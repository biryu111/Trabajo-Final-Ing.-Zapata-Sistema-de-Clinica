import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CambiosTemporalesService } from '../cambios-temporales/cambios-temporales.service';
import { AuditService } from '../audit/audit.service';
import { CreateSugerenciaDto } from './sugerencias.dto';
import { CategoriaSugerencia } from '@prisma/client';

@Injectable()
export class SugerenciasService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cambiosTemporalesService: CambiosTemporalesService,
    private readonly auditService: AuditService,
  ) {}

  async create(usuarioId: string, dto: CreateSugerenciaDto, ip?: string) {
    // 1. Límite diario: máximo 5 sugerencias por día por usuario
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const countToday = await this.prisma.sugerencia.count({
      where: {
        usuarioId,
        creadoEn: { gte: startOfDay },
      },
    });

    if (countToday >= 5) {
      throw new BadRequestException('Ha alcanzado el límite máximo permitido de 5 sugerencias por día.');
    }

    // 2. Validación de categoría TRATO_MEDICO
    if (dto.categoria === CategoriaSugerencia.TRATO_MEDICO) {
      if (!dto.doctorId) {
        throw new BadRequestException('Debe seleccionar el doctor correspondiente para evaluar el trato médico.');
      }

      // Verificar que el paciente haya tenido una cita con ese doctor
      const citaPrevia = await this.prisma.cita.findFirst({
        where: {
          pacienteId: usuarioId,
          doctorId: dto.doctorId,
        },
      });

      if (!citaPrevia) {
        throw new BadRequestException(
          'Solo puede enviar comentarios sobre trato médico a doctores con los que haya agendado una consulta previamente.',
        );
      }
    }

    // 3. Sanitización de texto (eliminar etiquetas HTML)
    const sanitizedMensaje = dto.mensaje.replace(/<[^>]*>?/gm, '').trim();
    if (sanitizedMensaje.length < 10) {
      throw new BadRequestException('El contenido de la sugerencia debe tener al menos 10 caracteres.');
    }

    const sugerencia = await this.prisma.sugerencia.create({
      data: {
        usuarioId,
        categoria: dto.categoria,
        doctorId: dto.categoria === CategoriaSugerencia.TRATO_MEDICO ? dto.doctorId : null,
        mensaje: sanitizedMensaje,
      },
    });

    await this.auditService.log({
      actorId: usuarioId,
      accion: 'SUGERENCIA_ENVIADA',
      entidad: 'Sugerencia',
      entidadId: sugerencia.id,
      detalle: { categoria: dto.categoria, doctorId: dto.doctorId },
      ip,
    });

    return {
      message: 'Sugerencia enviada correctamente. ¡Gracias por ayudarnos a mejorar!',
      sugerencia,
    };
  }

  async getMisSugerencias(usuarioId: string) {
    return this.prisma.sugerencia.findMany({
      where: { usuarioId, eliminadaEn: null },
      orderBy: { creadoEn: 'desc' },
      include: {
        doctor: {
          select: { id: true, nombre: true, especialidad: { select: { nombre: true } } },
        },
      },
    });
  }

  async getAllAdmin(query: { categoria?: CategoriaSugerencia; doctorId?: string }) {
    const where: any = { eliminadaEn: null };
    if (query.categoria) where.categoria = query.categoria;
    if (query.doctorId) where.doctorId = query.doctorId;

    return this.prisma.sugerencia.findMany({
      where,
      orderBy: { creadoEn: 'desc' },
      include: {
        usuario: { select: { id: true, nombre: true, email: true } },
        doctor: { select: { id: true, nombre: true } },
      },
    });
  }

  async eliminar(id: string, adminId: string, ip?: string) {
    const sug = await this.prisma.sugerencia.findUnique({
      where: { id },
    });

    if (!sug || sug.eliminadaEn) {
      throw new NotFoundException('Sugerencia no encontrada o ya eliminada');
    }

    const estadoPrevio = { eliminadaEn: null };
    const ahora = new Date();
    const estadoNuevo = { eliminadaEn: ahora };

    await this.prisma.sugerencia.update({
      where: { id },
      data: estadoNuevo,
    });

    // Registrar en Cambios Temporales (10 min reversible)
    await this.cambiosTemporalesService.registrarCambio({
      tipo: 'SUGERENCIA_ELIMINADA',
      entidad: 'Sugerencia',
      entidadId: id,
      estadoPrevio,
      estadoNuevo,
      descripcion: `Eliminación de sugerencia (${sug.categoria}) del usuario ${sug.usuarioId}`,
      adminId,
    });

    await this.auditService.log({
      actorId: adminId,
      accion: 'SUGERENCIA_ELIMINADA',
      entidad: 'Sugerencia',
      entidadId: id,
      ip,
    });

    return { message: 'Sugerencia eliminada con éxito (reversible por 10 minutos)' };
  }
}
