import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { NotificationsService } from '../notifications/notifications.service';
import { AuditService } from '../audit/audit.service';
import {
  UpdateDoctorCitaDto,
  CreateDoctorHorarioDto,
  CreateDoctorBloqueoDto,
  UpdateDoctorPerfilDto,
} from './doctor.dto';
import { EstadoCita } from '@prisma/client';

@Injectable()
export class DoctorService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly notificationsService: NotificationsService,
    private readonly auditService: AuditService,
  ) {}

  /**
   * Obtiene la entidad Doctor deduciéndola exclusivamente del usuario autenticado (Invariante 6)
   */
  async getDoctorByUsuarioId(usuarioId: string) {
    const doctor = await this.prisma.doctor.findUnique({
      where: { usuarioId },
      include: { especialidad: true },
    });

    if (!doctor) {
      throw new ForbiddenException('No tiene un perfil de doctor vinculado a su cuenta');
    }

    return doctor;
  }

  async getAgenda(
    usuarioId: string,
    query: { fecha?: string; estado?: EstadoCita },
  ) {
    const doctor = await this.getDoctorByUsuarioId(usuarioId);

    const where: any = { doctorId: doctor.id };

    if (query.fecha) {
      const inicio = new Date(query.fecha + 'T00:00:00.000Z');
      const fin = new Date(query.fecha + 'T23:59:59.999Z');
      where.fecha = { gte: inicio, lte: fin };
    }

    if (query.estado) {
      where.estado = query.estado;
    }

    return this.prisma.cita.findMany({
      where,
      orderBy: [{ fecha: 'asc' }, { horaInicio: 'asc' }],
      include: {
        paciente: {
          select: {
            id: true,
            nombre: true,
            email: true,
            telefono: true,
            avatarKey: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  async updateCita(
    usuarioId: string,
    citaId: string,
    dto: UpdateDoctorCitaDto,
    ip?: string,
  ) {
    const doctor = await this.getDoctorByUsuarioId(usuarioId);

    const cita = await this.prisma.cita.findUnique({
      where: { id: citaId },
      include: { paciente: true },
    });

    if (!cita) {
      throw new NotFoundException('Cita no encontrada');
    }

    // Invariante de seguridad: Solo el doctor asignado a la cita puede modificarla
    if (cita.doctorId !== doctor.id) {
      throw new ForbiddenException('No tiene permisos para modificar una cita de otro doctor');
    }

    const data: any = {};

    if (dto.estado) {
      data.estado = dto.estado;
    }

    if (dto.comentarioDoctor !== undefined) {
      data.comentarioDoctor = dto.comentarioDoctor.trim();
      data.comentarioEn = new Date();
    }

    const updated = await this.prisma.cita.update({
      where: { id: citaId },
      data,
    });

    // Notificaciones al paciente según la acción
    if (dto.comentarioDoctor) {
      await this.notificationsService.create({
        usuarioId: cita.pacienteId,
        tipo: 'DOCTOR',
        titulo: `Comentario médico del Dr. ${doctor.nombre}`,
        mensaje: dto.comentarioDoctor.slice(0, 150) + (dto.comentarioDoctor.length > 150 ? '...' : ''),
        enlace: '/cliente/citas',
      });
    }

    if (dto.estado === EstadoCita.CANCELADA) {
      await this.notificationsService.create({
        usuarioId: cita.pacienteId,
        tipo: 'CITA',
        titulo: 'Cita médica cancelada',
        mensaje: `El Dr. ${doctor.nombre} ha cancelado la cita programada para el ${cita.fecha.toISOString().split('T')[0]} a las ${cita.horaInicio}.`,
        enlace: '/cliente/citas',
      });
    }

    await this.auditService.log({
      actorId: usuarioId,
      accion: 'CITA_ATENDIDA_O_MODIFICADA_DOCTOR',
      entidad: 'Cita',
      entidadId: citaId,
      detalle: { estado: dto.estado, tieneComentario: !!dto.comentarioDoctor },
      ip,
    });

    return updated;
  }

  async getHorarios(usuarioId: string) {
    const doctor = await this.getDoctorByUsuarioId(usuarioId);
    return this.prisma.horario.findMany({
      where: { doctorId: doctor.id },
      orderBy: [{ diaSemana: 'asc' }, { horaInicio: 'asc' }],
    });
  }

  async createHorario(usuarioId: string, dto: CreateDoctorHorarioDto) {
    const doctor = await this.getDoctorByUsuarioId(usuarioId);

    if (dto.horaInicio >= dto.horaFin) {
      throw new BadRequestException('La hora de inicio debe ser anterior a la hora de fin');
    }

    const horario = await this.prisma.horario.create({
      data: {
        doctorId: doctor.id,
        diaSemana: dto.diaSemana,
        horaInicio: dto.horaInicio,
        horaFin: dto.horaFin,
      },
    });

    await this.redis.delByPattern(`disponibilidad:doctor:${doctor.id}:*`);
    await this.redis.delByPattern('doctores:*');

    return horario;
  }

  async deleteHorario(usuarioId: string, horarioId: string) {
    const doctor = await this.getDoctorByUsuarioId(usuarioId);

    const horario = await this.prisma.horario.findUnique({
      where: { id: horarioId },
    });

    if (!horario || horario.doctorId !== doctor.id) {
      throw new NotFoundException('Horario no encontrado');
    }

    await this.prisma.horario.delete({
      where: { id: horarioId },
    });

    await this.redis.delByPattern(`disponibilidad:doctor:${doctor.id}:*`);
    await this.redis.delByPattern('doctores:*');

    return { message: 'Horario eliminado exitosamente' };
  }

  async getBloqueos(usuarioId: string) {
    const doctor = await this.getDoctorByUsuarioId(usuarioId);
    return this.prisma.bloqueoHorario.findMany({
      where: { doctorId: doctor.id },
      orderBy: { fecha: 'asc' },
    });
  }

  async createBloqueo(usuarioId: string, dto: CreateDoctorBloqueoDto) {
    const doctor = await this.getDoctorByUsuarioId(usuarioId);
    const fechaObj = new Date(dto.fecha + 'T00:00:00.000Z');

    const bloqueo = await this.prisma.bloqueoHorario.create({
      data: {
        doctorId: doctor.id,
        fecha: fechaObj,
        motivo: dto.motivo,
      },
    });

    await this.redis.delByPattern(`disponibilidad:doctor:${doctor.id}:*`);
    await this.redis.delByPattern('doctores:*');

    return bloqueo;
  }

  async deleteBloqueo(usuarioId: string, bloqueoId: string) {
    const doctor = await this.getDoctorByUsuarioId(usuarioId);

    const bloqueo = await this.prisma.bloqueoHorario.findUnique({
      where: { id: bloqueoId },
    });

    if (!bloqueo || bloqueo.doctorId !== doctor.id) {
      throw new NotFoundException('Bloqueo no encontrado');
    }

    await this.prisma.bloqueoHorario.delete({
      where: { id: bloqueoId },
    });

    await this.redis.delByPattern(`disponibilidad:doctor:${doctor.id}:*`);
    await this.redis.delByPattern('doctores:*');

    return { message: 'Bloqueo eliminado exitosamente' };
  }

  /**
   * Comentarios anónimos de pacientes sobre trato médico dirigidos a este doctor
   */
  async getComentariosAnonimos(usuarioId: string) {
    const doctor = await this.getDoctorByUsuarioId(usuarioId);

    const comentarios = await this.prisma.sugerencia.findMany({
      where: {
        doctorId: doctor.id,
        categoria: 'TRATO_MEDICO',
        eliminadaEn: null,
      },
      orderBy: { creadoEn: 'desc' },
      select: {
        id: true,
        mensaje: true,
        creadoEn: true,
        // Usuario permanece estrictamente oculto/anónimo
      },
    });

    return comentarios;
  }

  async getPerfil(usuarioId: string) {
    const doctor = await this.getDoctorByUsuarioId(usuarioId);
    const usuario = await this.prisma.usuario.findUnique({
      where: { id: usuarioId },
      select: { email: true, nombre: true, telefono: true, avatarKey: true, avatarUrl: true },
    });

    return {
      doctor,
      usuario,
    };
  }

  async updatePerfil(usuarioId: string, dto: UpdateDoctorPerfilDto) {
    const doctor = await this.getDoctorByUsuarioId(usuarioId);

    if (dto.biografia !== undefined) {
      await this.prisma.doctor.update({
        where: { id: doctor.id },
        data: { biografia: dto.biografia },
      });
      await this.redis.delByPattern('doctores:*');
    }

    if (dto.avatarKey !== undefined || dto.avatarUrl !== undefined) {
      await this.prisma.usuario.update({
        where: { id: usuarioId },
        data: {
          avatarKey: dto.avatarKey,
          avatarUrl: dto.avatarUrl,
        },
      });
      await this.redis.del(`usuario:auth:${usuarioId}`);
    }

    return this.getPerfil(usuarioId);
  }
}
