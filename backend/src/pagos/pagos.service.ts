import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import { NotificationsService } from '../notifications/notifications.service';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class PagosService {
  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
    private auditService: AuditService,
    private notificationsService: NotificationsService,
  ) {}

  async pagar(userId: string, citaId: string, ip?: string) {
    const cita = await this.prisma.cita.findUnique({
      where: { id: citaId },
      include: {
        doctor: { include: { especialidad: true } },
        pago: true,
      },
    });

    if (!cita) {
      throw new NotFoundException('Cita no encontrada');
    }

    if (cita.pacienteId !== userId) {
      throw new ForbiddenException('No tiene permisos para pagar esta cita');
    }

    if (cita.estado === 'CANCELADA') {
      throw new BadRequestException('No se puede pagar una cita cancelada');
    }

    // Idempotencia: si ya está pagada, retornar el pago existente
    if (cita.estadoPago === 'PAGADO' && cita.pago) {
      return cita.pago;
    }

    if (cita.estadoPago !== 'PENDIENTE') {
      throw new BadRequestException(
        `No se puede pagar una cita con estado de pago: ${cita.estadoPago}`,
      );
    }

    if (new Decimal(cita.monto.toString()).lte(0)) {
      throw new BadRequestException('El monto de la cita es 0 (consulta gratis)');
    }

    return await this.prisma.$transaction(async (tx) => {
      const pago = await tx.pago.create({
        data: {
          citaId,
          pacienteId: userId,
          monto: cita.monto,
          metodo: 'DEMO',
          estado: 'PAGADO',
        },
      });

      await tx.cita.update({
        where: { id: citaId },
        data: { estadoPago: 'PAGADO' },
      });

      await this.notificationsService.create({
        usuarioId: userId,
        tipo: 'CITA',
        titulo: 'Pago Confirmado (Demo)',
        mensaje: `Tu pago demo de S/ ${cita.monto.toString()} para la cita con Dr. ${cita.doctor.nombre} ha sido registrado.`,
        enlace: '/cliente/pagos',
      });

      await this.auditService.log({
        actorId: userId,
        accion: 'PAGO_DEMO',
        entidad: 'Pago',
        entidadId: pago.id,
        detalle: { citaId, monto: cita.monto.toString(), metodo: 'DEMO' },
        ip,
      });

      // Invalidar cachés de métricas y ganancias
      await this.redisService.delByPattern('admin:metricas:*');
      await this.redisService.delByPattern('admin:ganancias:*');

      return pago;
    });
  }

  async getMisPagos(userId: string) {
    const user = await this.prisma.usuario.findUnique({
      where: { id: userId },
      select: { consultasGratis: true },
    });

    const citas = await this.prisma.cita.findMany({
      where: { pacienteId: userId },
      include: {
        doctor: { include: { especialidad: true } },
        pago: true,
      },
      orderBy: { creadoEn: 'desc' },
    });

    const citasPendientes = citas.filter((c) => c.estadoPago === 'PENDIENTE' && c.estado !== 'CANCELADA');
    const citasPagadas = citas.filter((c) => c.estadoPago === 'PAGADO');
    const citasGratis = citas.filter((c) => c.estadoPago === 'GRATIS');
    const citasReembolsadas = citas.filter((c) => c.estadoPago === 'REEMBOLSADO');

    const totalPendiente = citasPendientes.reduce(
      (sum, c) => sum.add(new Decimal(c.monto.toString())),
      new Decimal(0),
    );

    return {
      citasPendientes,
      citasPagadas,
      citasGratis,
      citasReembolsadas,
      totalPendiente: totalPendiente.toString(),
      consultasGratis: user?.consultasGratis ?? 0,
    };
  }

  async getComprobante(userId: string, pagoId: string) {
    const pago = await this.prisma.pago.findUnique({
      where: { id: pagoId },
      include: {
        cita: {
          include: {
            doctor: { include: { especialidad: true } },
            paciente: { select: { id: true, nombre: true, email: true } },
          },
        },
      },
    });

    if (!pago) {
      throw new NotFoundException('Comprobante no encontrado');
    }

    if (pago.pacienteId !== userId) {
      throw new ForbiddenException('No tiene permisos para ver este comprobante');
    }

    return pago;
  }
}
