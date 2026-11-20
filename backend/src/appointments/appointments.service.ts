import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateCitaDto, ReprogramarCitaDto, AdminUpdateCitaDto } from './appointments.dto';
import { EstadoCita } from '@prisma/client';

@Injectable()
export class AppointmentsService {
  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
    private notificationsService: NotificationsService,
  ) {}

  async createCita(pacienteId: string, dto: CreateCitaDto) {
    // Invariante 7: Un DOCTOR no puede agendar citas como paciente
    const paciente = await this.prisma.usuario.findUnique({
      where: { id: pacienteId },
      select: { id: true, rol: true, nombre: true, email: true },
    });

    if (paciente?.rol === 'DOCTOR') {
      throw new ForbiddenException('Los doctores no pueden agendar citas médicas como pacientes');
    }

    const fechaObj = new Date(dto.fecha + 'T00:00:00.000Z');
    if (isNaN(fechaObj.getTime())) {
      throw new BadRequestException('Fecha inválida');
    }

    const hoyStr = new Date().toISOString().split('T')[0];
    if (dto.fecha < hoyStr) {
      throw new BadRequestException('No se pueden agendar citas en fechas pasadas');
    }

    const doctor = await this.prisma.doctor.findUnique({
      where: { id: dto.doctorId },
      include: { horarios: true, especialidad: true },
    });

    if (!doctor || !doctor.activo) {
      throw new NotFoundException('El doctor seleccionado no está disponible');
    }

    // Verificar si el doctor tiene un bloqueo de fecha
    const inicioDia = new Date(dto.fecha + 'T00:00:00.000Z');
    const finDia = new Date(dto.fecha + 'T23:59:59.999Z');
    const bloqueo = await this.prisma.bloqueoHorario.findFirst({
      where: {
        doctorId: dto.doctorId,
        fecha: { gte: inicioDia, lte: finDia },
      },
    });

    if (bloqueo) {
      throw new ConflictException('El doctor no se encuentra disponible en la fecha seleccionada');
    }

    return await this.prisma.$transaction(async (tx) => {
      const solapamiento = await tx.cita.findFirst({
        where: {
          doctorId: dto.doctorId,
          fecha: fechaObj,
          horaInicio: dto.horaInicio,
          estado: { in: ['PENDIENTE', 'CONFIRMADA'] },
        },
      });

      if (solapamiento) {
        throw new ConflictException(
          'El horario seleccionado ya fue reservado por otro paciente. Por favor elija otro turno.',
        );
      }

      const nuevaCita = await tx.cita.create({
        data: {
          pacienteId,
          doctorId: dto.doctorId,
          fecha: fechaObj,
          horaInicio: dto.horaInicio,
          horaFin: dto.horaFin,
          estado: EstadoCita.CONFIRMADA,
        },
        include: {
          doctor: {
            include: { especialidad: true },
          },
          paciente: {
            select: { id: true, nombre: true, email: true, telefono: true },
          },
        },
      });

      // Lógica de precios y consultas gratis (Fase 3)
      const precioConsulta = doctor!.especialidad?.precioConsulta ?? 60;
      let monto = precioConsulta;
      let estadoPago: 'PENDIENTE' | 'GRATIS' = 'PENDIENTE';
      let consultaGratisUsada = false;

      // Intentar usar consulta gratis (descuento atómico)
      const descuento = await tx.usuario.updateMany({
        where: { id: pacienteId, consultasGratis: { gt: 0 } },
        data: { consultasGratis: { decrement: 1 } },
      });

      if (descuento.count > 0) {
        monto = 0;
        estadoPago = 'GRATIS';
        consultaGratisUsada = true;
      }

      // Actualizar la cita con monto y estado de pago
      const citaConPago = await tx.cita.update({
        where: { id: nuevaCita.id },
        data: { monto, estadoPago },
        include: {
          doctor: { include: { especialidad: true } },
          paciente: { select: { id: true, nombre: true, email: true, telefono: true, consultasGratis: true } },
        },
      });

      await this.redisService.del(`disponibilidad:doctor:${dto.doctorId}:${dto.fecha}`);

      // Notificaciones de Cita Creada
      if (doctor.usuarioId) {
        await this.notificationsService.create({
          usuarioId: doctor.usuarioId,
          tipo: 'CITA',
          titulo: 'Nueva Cita Agendada',
          mensaje: `El paciente ${paciente?.nombre || 'Paciente'} reservó una cita para el ${dto.fecha} a las ${dto.horaInicio}.`,
          enlace: '/doctor/agenda',
        });
      }

      await this.notificationsService.create({
        usuarioId: pacienteId,
        tipo: 'CITA',
        titulo: 'Cita Confirmada',
        mensaje: `Tu cita con el Dr. ${doctor.nombre} fue confirmada para el ${dto.fecha} a las ${dto.horaInicio}.`,
        enlace: '/cliente/citas',
      });

      return citaConPago;
    });
  }

  async getMisCitas(pacienteId: string) {
    return this.prisma.cita.findMany({
      where: { pacienteId },
      include: {
        doctor: {
          include: { especialidad: true },
        },
      },
      orderBy: [{ fecha: 'desc' }, { horaInicio: 'asc' }],
    });
  }

  async cancelarMiCita(pacienteId: string, citaId: string) {
    const cita = await this.prisma.cita.findUnique({
      where: { id: citaId },
    });

    if (!cita) {
      throw new NotFoundException('Cita no encontrada');
    }

    if (cita.pacienteId !== pacienteId) {
      throw new ForbiddenException('No tiene permisos para modificar esta cita');
    }

    if (cita.estado === EstadoCita.CANCELADA) {
      throw new BadRequestException('La cita ya se encuentra cancelada');
    }

    const fechaHoraCitaStr = `${cita.fecha.toISOString().split('T')[0]}T${cita.horaInicio}:00.000Z`;
    const fechaHoraCita = new Date(fechaHoraCitaStr);
    const ahora = new Date();

    const diferenciaHoras = (fechaHoraCita.getTime() - ahora.getTime()) / (1000 * 60 * 60);

    if (diferenciaHoras < 2 && fechaHoraCita > ahora) {
      throw new BadRequestException(
        'Solo se pueden cancelar citas con al menos 2 horas de anticipación.',
      );
    }

    const citaCancelada = await this.prisma.cita.update({
      where: { id: citaId },
      data: { estado: EstadoCita.CANCELADA },
      include: { doctor: true },
    });

    // Lógica de reembolso/devolución de consulta gratis (Fase 3)
    if (cita.estadoPago === 'GRATIS') {
      // Devolver la consulta gratis
      await this.prisma.usuario.update({
        where: { id: pacienteId },
        data: { consultasGratis: { increment: 1 } },
      });
    } else if (cita.estadoPago === 'PAGADO') {
      // Reembolso ficticio
      await this.prisma.cita.update({
        where: { id: citaId },
        data: { estadoPago: 'REEMBOLSADO' },
      });
      await this.prisma.pago.updateMany({
        where: { citaId },
        data: { estado: 'REEMBOLSADO', reembolsadoEn: new Date() },
      });
      // Invalidar cachés de ganancias
      await this.redisService.delByPattern('admin:ganancias:*');
    }

    const fechaStr = cita.fecha.toISOString().split('T')[0];
    await this.redisService.del(`disponibilidad:doctor:${cita.doctorId}:${fechaStr}`);

    if (citaCancelada.doctor?.usuarioId) {
      await this.notificationsService.create({
        usuarioId: citaCancelada.doctor.usuarioId,
        tipo: 'CITA',
        titulo: 'Cita Cancelada por Paciente',
        mensaje: `La cita del ${fechaStr} a las ${cita.horaInicio} fue cancelada por el paciente.`,
        enlace: '/doctor/agenda',
      });
    }

    return citaCancelada;
  }

  async reprogramarMiCita(pacienteId: string, citaId: string, dto: ReprogramarCitaDto) {
    const cita = await this.prisma.cita.findUnique({ where: { id: citaId } });
    if (!cita) throw new NotFoundException('Cita no encontrada');
    if (cita.pacienteId !== pacienteId) throw new ForbiddenException('Acceso no autorizado');

    const nuevaFechaObj = new Date(dto.fecha + 'T00:00:00.000Z');

    return await this.prisma.$transaction(async (tx) => {
      const solapamiento = await tx.cita.findFirst({
        where: {
          doctorId: cita.doctorId,
          fecha: nuevaFechaObj,
          horaInicio: dto.horaInicio,
          id: { not: citaId },
          estado: { in: ['PENDIENTE', 'CONFIRMADA'] },
        },
      });

      if (solapamiento) {
        throw new ConflictException('El nuevo horario solicitado no está disponible');
      }

      const citaActualizada = await tx.cita.update({
        where: { id: citaId },
        data: {
          fecha: nuevaFechaObj,
          horaInicio: dto.horaInicio,
          horaFin: dto.horaFin,
          estado: EstadoCita.CONFIRMADA,
        },
        include: { doctor: { include: { especialidad: true } } },
      });

      const viejaFechaStr = cita.fecha.toISOString().split('T')[0];
      await this.redisService.del(`disponibilidad:doctor:${cita.doctorId}:${viejaFechaStr}`);
      await this.redisService.del(`disponibilidad:doctor:${cita.doctorId}:${dto.fecha}`);

      return citaActualizada;
    });
  }

  async getAllCitas(doctor?: string, fecha?: string, estado?: EstadoCita) {
    const where: any = {};
    if (doctor) where.doctorId = doctor;
    if (fecha) where.fecha = new Date(fecha + 'T00:00:00.000Z');
    if (estado) where.estado = estado;

    return this.prisma.cita.findMany({
      where,
      include: {
        paciente: { select: { id: true, nombre: true, email: true, telefono: true } },
        doctor: { include: { especialidad: true } },
      },
      orderBy: [{ fecha: 'desc' }, { horaInicio: 'asc' }],
    });
  }

  async updateCitaAdmin(citaId: string, dto: AdminUpdateCitaDto) {
    const cita = await this.prisma.cita.findUnique({ where: { id: citaId } });
    if (!cita) throw new NotFoundException('Cita no encontrada');

    const citaActualizada = await this.prisma.cita.update({
      where: { id: citaId },
      data: {
        estado: dto.estado,
        doctorId: dto.doctorId,
      },
      include: { doctor: true, paciente: true },
    });

    const fechaStr = cita.fecha.toISOString().split('T')[0];
    await this.redisService.del(`disponibilidad:doctor:${cita.doctorId}:${fechaStr}`);

    return citaActualizada;
  }
}
