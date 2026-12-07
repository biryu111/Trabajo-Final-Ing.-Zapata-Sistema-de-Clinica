import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class CambiosTemporalesService {
  private readonly logger = new Logger(CambiosTemporalesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly auditService: AuditService,
  ) {}

  async registrarCambio(data: {
    tipo: string;
    entidad: string;
    entidadId: string;
    estadoPrevio: any;
    estadoNuevo: any;
    descripcion: string;
    adminId: string;
  }) {
    const expiraEn = new Date(Date.now() + 10 * 60 * 1000); // 10 minutos

    return this.prisma.cambioTemporal.create({
      data: {
        tipo: data.tipo,
        entidad: data.entidad,
        entidadId: data.entidadId,
        estadoPrevio: data.estadoPrevio,
        estadoNuevo: data.estadoNuevo,
        descripcion: data.descripcion,
        adminId: data.adminId,
        expiraEn,
      },
    });
  }

  async getVigentes() {
    return this.prisma.cambioTemporal.findMany({
      where: {
        expiraEn: { gt: new Date() },
        revertidoEn: null,
      },
      orderBy: { creadoEn: 'desc' },
    });
  }

  private valuesMatch(current: unknown, expected: unknown) {
    const currentIsDate = current instanceof Date;
    const expectedIsDate = expected instanceof Date;

    if (currentIsDate || expectedIsDate) {
      const currentTime =
        currentIsDate ? current.getTime() : typeof current === 'string' ? Date.parse(current) : NaN;
      const expectedTime =
        expectedIsDate ? expected.getTime() : typeof expected === 'string' ? Date.parse(expected) : NaN;

      return Number.isFinite(currentTime) && currentTime === expectedTime;
    }

    return current === expected;
  }

  async finalizarBorradosUsuarios(ids: string[], adminId: string, ip?: string) {
    if (ids.length === 0 || ids.length > 100 || new Set(ids).size !== ids.length) {
      throw new BadRequestException('La selección de borrados no es válida.');
    }

    const ahora = new Date();
    const count = await this.prisma.$transaction(async (tx) => {
      const cambios = await tx.cambioTemporal.findMany({
        where: {
          id: { in: ids },
          entidad: 'Usuario',
          tipo: 'USUARIO_ELIMINADO',
          expiraEn: { gt: ahora },
          revertidoEn: null,
        },
      });

      if (cambios.length !== ids.length) {
        throw new BadRequestException(
          'Selecciona únicamente borrados de usuario vigentes y no revertidos.',
        );
      }

      for (const cambio of cambios) {
        const usuario = await tx.usuario.findUnique({ where: { id: cambio.entidadId } });
        if (!usuario) {
          throw new ConflictException('No se puede consolidar el borrado porque la cuenta ya no existe.');
        }

        const estadoEsperado = cambio.estadoNuevo as Record<string, unknown>;
        if (
          !('eliminadoEn' in estadoEsperado) ||
          estadoEsperado.eliminadoEn === null ||
          estadoEsperado.activo !== false ||
          usuario.eliminadoEn === null ||
          usuario.eliminadoEn === undefined ||
          usuario.activo !== false
        ) {
          throw new ConflictException(
            'No se puede consolidar el borrado porque la cuenta ya no está eliminada.',
          );
        }

        for (const key of Object.keys(estadoEsperado)) {
          if (key in usuario && !this.valuesMatch(usuario[key], estadoEsperado[key])) {
            throw new ConflictException(
              'No se puede consolidar el borrado porque la cuenta cambió después de la eliminación.',
            );
          }
        }
      }

      const resultado = await tx.cambioTemporal.updateMany({
        where: {
          id: { in: ids },
          entidad: 'Usuario',
          tipo: 'USUARIO_ELIMINADO',
          expiraEn: { gt: ahora },
          revertidoEn: null,
        },
        data: { expiraEn: ahora },
      });

      if (resultado.count !== ids.length) {
        throw new ConflictException('Uno o más cambios dejaron de estar disponibles para consolidar.');
      }

      return resultado.count;
    });

    for (const id of ids) {
      await this.auditService.log({
        actorId: adminId,
        accion: 'USUARIO_ELIMINADO_CONSOLIDADO',
        entidad: 'CambioTemporal',
        entidadId: id,
        ip,
      });
    }

    return {
      message: `${count} borrado(s) lógico(s) consolidado(s). Las citas e historial se conservaron.`,
      count,
    };
  }

  async deshacer(id: string, adminId: string, ip?: string) {
    const cambio = await this.prisma.cambioTemporal.findUnique({
      where: { id },
    });

    if (!cambio) {
      throw new NotFoundException('Registro de cambio temporal no encontrado');
    }

    if (cambio.revertidoEn) {
      throw new BadRequestException('Este cambio ya fue revertido previamente');
    }

    if (new Date(cambio.expiraEn) <= new Date()) {
      throw new BadRequestException('El período de 10 minutos para revertir este cambio ha expirado');
    }

    const { entidad, entidadId, estadoPrevio, estadoNuevo } = cambio;

    // Verificar y revertir según la entidad
    if (entidad === 'Usuario') {
      const user = await this.prisma.usuario.findUnique({
        where: { id: entidadId },
      });

      if (!user) {
        throw new NotFoundException('El usuario objetivo ya no existe en el sistema');
      }

      // Validar si el estado actual difiere del estadoNuevo (si fue modificado entre tanto)
      const expectedNewState = estadoNuevo as Record<string, any>;
      for (const key of Object.keys(expectedNewState)) {
        if (key in user && !this.valuesMatch(user[key], expectedNewState[key])) {
          throw new ConflictException(
            `El usuario fue modificado posteriormente (campo ${key} no coincide). No se puede revertir automáticamente.`,
          );
        }
      }

      // Revertir a estado previo
      const previous = estadoPrevio as Record<string, any>;
      await this.prisma.usuario.update({
        where: { id: entidadId },
        data: {
          ...previous,
          tokenVersion: { increment: 1 },
        },
      });

      await this.redis.del(`usuario:auth:${entidadId}`);
    } else if (entidad === 'Doctor') {
      const doc = await this.prisma.doctor.findUnique({
        where: { id: entidadId },
      });
      if (!doc) throw new NotFoundException('Doctor no encontrado');

      const expected = estadoNuevo as Record<string, any>;
      for (const key of Object.keys(expected)) {
        if (key in doc && doc[key] !== expected[key]) {
          throw new ConflictException(`El doctor fue modificado posteriormente.`);
        }
      }

      await this.prisma.doctor.update({
        where: { id: entidadId },
        data: estadoPrevio as any,
      });
      await this.redis.delByPattern('doctores:*');
    } else if (entidad === 'Sugerencia') {
      await this.prisma.sugerencia.update({
        where: { id: entidadId },
        data: estadoPrevio as any,
      });
    } else if (entidad === 'Noticia') {
      await this.prisma.noticia.update({
        where: { id: entidadId },
        data: estadoPrevio as any,
      });
      await this.redis.del('noticias:activas');
    } else if (entidad === 'Configuracion') {
      await this.prisma.configuracion.update({
        where: { clave: entidadId },
        data: { valor: (estadoPrevio as any).valor },
      });
      await this.redis.del(`config:${entidadId}`);
    }

    // Marcar como revertido
    const updatedCambio = await this.prisma.cambioTemporal.update({
      where: { id },
      data: { revertidoEn: new Date() },
    });

    await this.auditService.log({
      actorId: adminId,
      accion: 'CAMBIO_TEMPORAL_REVERTIDO',
      entidad,
      entidadId,
      detalle: { cambioId: id, tipo: cambio.tipo, estadoPrevio },
      ip,
    });

    return {
      message: `Cambio revertido con éxito: ${cambio.descripcion}`,
      cambio: updatedCambio,
    };
  }
}
