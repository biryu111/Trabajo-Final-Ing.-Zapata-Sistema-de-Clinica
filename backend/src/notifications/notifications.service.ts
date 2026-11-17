import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TipoNotificacion } from '@prisma/client';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    usuarioId: string;
    tipo: TipoNotificacion;
    titulo: string;
    mensaje: string;
    enlace?: string;
  }) {
    return this.prisma.notificacion.create({
      data: {
        usuarioId: data.usuarioId,
        tipo: data.tipo,
        titulo: data.titulo,
        mensaje: data.mensaje,
        enlace: data.enlace,
      },
    });
  }

  async notifyActivePatients(data: {
    tipo: TipoNotificacion;
    titulo: string;
    mensaje: string;
    enlace?: string;
  }) {
    const patients = await this.prisma.usuario.findMany({
      where: { rol: 'CLIENTE', activo: true, eliminadoEn: null },
      select: { id: true },
    });

    if (patients.length === 0) return { count: 0 };

    return this.prisma.notificacion.createMany({
      data: patients.map((p) => ({
        usuarioId: p.id,
        tipo: data.tipo,
        titulo: data.titulo,
        mensaje: data.mensaje,
        enlace: data.enlace,
      })),
    });
  }

  async getMisNotificaciones(
    usuarioId: string,
    query: { pagina?: number; limite?: number; soloNoLeidas?: boolean },
  ) {
    const pagina = Math.max(1, Number(query.pagina) || 1);
    const limite = Math.min(50, Math.max(1, Number(query.limite) || 10));
    const skip = (pagina - 1) * limite;

    const where: any = { usuarioId };
    if (query.soloNoLeidas) {
      where.leida = false;
    }

    const [items, total] = await Promise.all([
      this.prisma.notificacion.findMany({
        where,
        orderBy: { creadoEn: 'desc' },
        skip,
        take: limite,
      }),
      this.prisma.notificacion.count({ where }),
    ]);

    return {
      data: items,
      meta: {
        total,
        pagina,
        limite,
        totalPaginas: Math.ceil(total / limite),
      },
    };
  }

  async getContadorNoLeidas(usuarioId: string) {
    const count = await this.prisma.notificacion.count({
      where: { usuarioId, leida: false },
    });
    return { noLeidas: count };
  }

  async marcarLeida(usuarioId: string, id: string) {
    const notif = await this.prisma.notificacion.findFirst({
      where: { id, usuarioId },
    });
    if (!notif) {
      throw new NotFoundException('Notificación no encontrada');
    }

    return this.prisma.notificacion.update({
      where: { id },
      data: { leida: true },
    });
  }

  async marcarTodasLeidas(usuarioId: string) {
    await this.prisma.notificacion.updateMany({
      where: { usuarioId, leida: false },
      data: { leida: true },
    });
    return { message: 'Todas las notificaciones han sido marcadas como leídas' };
  }
}
