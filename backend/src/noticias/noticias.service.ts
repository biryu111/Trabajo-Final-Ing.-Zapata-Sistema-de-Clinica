import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CambiosTemporalesService } from '../cambios-temporales/cambios-temporales.service';
import { AuditService } from '../audit/audit.service';
import { CreateNoticiaDto, UpdateNoticiaDto } from './noticias.dto';

@Injectable()
export class NoticiasService {
  private static readonly CACHE_KEY = 'noticias:activas';

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly notificationsService: NotificationsService,
    private readonly cambiosTemporalesService: CambiosTemporalesService,
    private readonly auditService: AuditService,
  ) {}

  async getActivas() {
    const cached = await this.redis.get(NoticiasService.CACHE_KEY);
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {
        // Fallback
      }
    }

    const now = new Date();
    const noticias = await this.prisma.noticia.findMany({
      where: {
        activa: true,
        eliminadaEn: null,
        AND: [
          { OR: [{ visibleDesde: null }, { visibleDesde: { lte: now } }] },
          { OR: [{ visibleHasta: null }, { visibleHasta: { gte: now } }] },
        ],
      },
      orderBy: [{ orden: 'asc' }, { creadoEn: 'desc' }],
    });

    await this.redis.set(NoticiasService.CACHE_KEY, JSON.stringify(noticias), 300);
    return noticias;
  }

  async getAllAdmin() {
    return this.prisma.noticia.findMany({
      where: { eliminadaEn: null },
      orderBy: [{ orden: 'asc' }, { creadoEn: 'desc' }],
    });
  }

  async create(dto: CreateNoticiaDto, adminId: string, ip?: string) {
    const { notificarPacientes, ...data } = dto;

    const noticia = await this.prisma.noticia.create({
      data: {
        titulo: data.titulo,
        subtitulo: data.subtitulo,
        imagenUrl: data.imagenUrl,
        tipo: data.tipo,
        ctaTexto: data.ctaTexto,
        ctaEnlace: data.ctaEnlace,
        activa: data.activa !== undefined ? data.activa : true,
        orden: data.orden !== undefined ? data.orden : 0,
        visibleDesde: data.visibleDesde ? new Date(data.visibleDesde) : null,
        visibleHasta: data.visibleHasta ? new Date(data.visibleHasta) : null,
      },
    });

    await this.redis.del(NoticiasService.CACHE_KEY);

    if (notificarPacientes) {
      await this.notificationsService.notifyActivePatients({
        tipo: 'OFERTA',
        titulo: `📢 Promoción: ${noticia.titulo}`,
        mensaje: noticia.subtitulo || noticia.titulo,
        enlace: noticia.ctaEnlace || '/',
      });
    }

    await this.auditService.log({
      actorId: adminId,
      accion: 'NOTICIA_CREADA',
      entidad: 'Noticia',
      entidadId: noticia.id,
      detalle: { titulo: noticia.titulo, tipo: noticia.tipo },
      ip,
    });

    return noticia;
  }

  async update(id: string, dto: UpdateNoticiaDto, adminId: string, ip?: string) {
    const existing = await this.prisma.noticia.findUnique({ where: { id } });
    if (!existing || existing.eliminadaEn) {
      throw new NotFoundException('Noticia no encontrada');
    }

    const { notificarPacientes, ...data } = dto;

    const updated = await this.prisma.noticia.update({
      where: { id },
      data: {
        ...data,
        visibleDesde: data.visibleDesde ? new Date(data.visibleDesde) : null,
        visibleHasta: data.visibleHasta ? new Date(data.visibleHasta) : null,
      },
    });

    await this.redis.del(NoticiasService.CACHE_KEY);

    await this.auditService.log({
      actorId: adminId,
      accion: 'NOTICIA_ACTUALIZADA',
      entidad: 'Noticia',
      entidadId: id,
      ip,
    });

    return updated;
  }

  async delete(id: string, adminId: string, ip?: string) {
    const existing = await this.prisma.noticia.findUnique({ where: { id } });
    if (!existing || existing.eliminadaEn) {
      throw new NotFoundException('Noticia no encontrada');
    }

    const estadoPrevio = { eliminadaEn: null };
    const ahora = new Date();
    const estadoNuevo = { eliminadaEn: ahora };

    await this.prisma.noticia.update({
      where: { id },
      data: estadoNuevo,
    });

    await this.redis.del(NoticiasService.CACHE_KEY);

    await this.cambiosTemporalesService.registrarCambio({
      tipo: 'NOTICIA_ELIMINADA',
      entidad: 'Noticia',
      entidadId: id,
      estadoPrevio,
      estadoNuevo,
      descripcion: `Eliminación de noticia/promoción: "${existing.titulo}"`,
      adminId,
    });

    await this.auditService.log({
      actorId: adminId,
      accion: 'NOTICIA_ELIMINADA',
      entidad: 'Noticia',
      entidadId: id,
      ip,
    });

    return { message: 'Noticia eliminada correctamente (reversible por 10 minutos)' };
  }
}
