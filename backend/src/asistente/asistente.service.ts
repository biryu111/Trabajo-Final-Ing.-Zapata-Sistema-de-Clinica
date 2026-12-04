import {
  Injectable,
  Inject,
  HttpException,
  HttpStatus,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { AsistentePromptService } from './asistente-prompt.service';
import {
  PROVEEDOR_IA_TOKEN,
  ProveedorIA,
  MensajeChat,
} from './proveedor-ia.interface';
import {
  ActualizarAjustesAsistenteDto,
  ActualizarAsistenteUsuarioDto,
  EnviarMensajeDto,
} from './asistente.dto';

export type MotivoAsistente =
  | 'SIN_ACCESO'
  | 'VENCIDO'
  | 'APAGADO'
  | 'TOPE_GLOBAL'
  | 'CUPO_AGOTADO'
  | 'SIN_PROVEEDOR'
  | null;

export interface EstadoAsistenteResponse {
  disponible: boolean;
  motivo: MotivoAsistente;
  restantesHoy: number;
  cupoDiario: number;
  venceEn: Date | null;
}

@Injectable()
export class AsistenteService {
  private readonly logger = new Logger(AsistenteService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly configService: ConfigService,
    private readonly promptService: AsistentePromptService,
    @Inject(PROVEEDOR_IA_TOKEN) private readonly proveedorIA: ProveedorIA,
  ) {}

  /**
   * Calcula el inicio del día actual en zona horaria America/Lima como objeto Date (@db.Date).
   */
  obtenerFechaLimaHoy(): Date {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Lima',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const fechaStr = formatter.format(new Date()); // YYYY-MM-DD
    return new Date(`${fechaStr}T00:00:00.000Z`);
  }

  private get requireEmailVerification(): boolean {
    const val =
      this.configService.get<string>('REQUIRE_EMAIL_VERIFICATION') ??
      process.env.REQUIRE_EMAIL_VERIFICATION;
    return val !== 'false';
  }

  private get maxOutputTokens(): number {
    const raw =
      this.configService.get<string>('AI_MAX_OUTPUT_TOKENS') ||
      process.env.AI_MAX_OUTPUT_TOKENS ||
      '400';
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 400;
  }

  private async obtenerConfigGlobal(): Promise<{ activo: boolean; topeGlobalDiario: number }> {
    const [cfgActivo, cfgTope] = await Promise.all([
      this.prisma.configuracion.findUnique({ where: { clave: 'asistente_activo' } }),
      this.prisma.configuracion.findUnique({ where: { clave: 'asistente_tope_global_diario' } }),
    ]);

    let activo = true;
    if (cfgActivo) {
      if (typeof cfgActivo.valor === 'boolean') activo = cfgActivo.valor;
      else if (typeof cfgActivo.valor === 'object' && cfgActivo.valor !== null) {
        activo = Boolean((cfgActivo.valor as any).activo ?? true);
      }
    }

    let topeGlobalDiario = 200;
    if (cfgTope) {
      if (typeof cfgTope.valor === 'number') topeGlobalDiario = cfgTope.valor;
      else if (typeof cfgTope.valor === 'object' && cfgTope.valor !== null) {
        topeGlobalDiario = Number((cfgTope.valor as any).tope ?? (cfgTope.valor as any).valor ?? 200);
      }
    }

    return { activo, topeGlobalDiario };
  }

  private verificarCorreoVerificado(user: {
    esDemo?: boolean;
    emailVerificadoEn?: Date | null;
  }) {
    if (!user.esDemo && this.requireEmailVerification && !user.emailVerificadoEn) {
      throw new HttpException(
        {
          statusCode: HttpStatus.FORBIDDEN,
          error: {
            code: 'CORREO_NO_VERIFICADO',
            message: 'Debes verificar tu correo electrónico para usar el asistente virtual.',
          },
        },
        HttpStatus.FORBIDDEN,
      );
    }
  }

  async getEstado(usuarioId: string): Promise<EstadoAsistenteResponse> {
    const user = await this.prisma.usuario.findUnique({
      where: { id: usuarioId },
      select: {
        id: true,
        rol: true,
        activo: true,
        eliminadoEn: true,
        esDemo: true,
        emailVerificadoEn: true,
        asistenteActivo: true,
        asistenteCupoDiario: true,
        asistenteVenceEn: true,
      },
    });

    if (!user || !user.activo || user.eliminadoEn) {
      throw new HttpException(
        { statusCode: HttpStatus.FORBIDDEN, error: { code: 'ASISTENTE_SIN_ACCESO', message: 'Usuario inactivo' } },
        HttpStatus.FORBIDDEN,
      );
    }

    this.verificarCorreoVerificado(user);

    const hoy = this.obtenerFechaLimaHoy();
    const [{ activo: globalActivo, topeGlobalDiario }, usoUsuario, usoGlobal] = await Promise.all([
      this.obtenerConfigGlobal(),
      this.prisma.asistenteUso.findUnique({
        where: { usuarioId_fecha: { usuarioId, fecha: hoy } },
      }),
      this.prisma.asistenteUso.aggregate({
        where: { fecha: hoy },
        _sum: { mensajes: true },
      }),
    ]);

    const cupoDiario =
      user.rol === 'ADMIN'
        ? user.asistenteCupoDiario || 100
        : user.asistenteCupoDiario || 20;
    const mensajesHoy = usoUsuario?.mensajes || 0;
    const totalGlobalHoy = usoGlobal?._sum?.mensajes || 0;
    const venceEn = user.asistenteVenceEn || null;

    if (!globalActivo) {
      return {
        disponible: false,
        motivo: 'APAGADO',
        restantesHoy: 0,
        cupoDiario,
        venceEn,
      };
    }

    if (!this.proveedorIA.isConfigured()) {
      return {
        disponible: false,
        motivo: 'SIN_PROVEEDOR',
        restantesHoy: 0,
        cupoDiario,
        venceEn,
      };
    }

    const tieneAcceso = user.rol === 'ADMIN' || user.asistenteActivo;
    if (!tieneAcceso) {
      return {
        disponible: false,
        motivo: 'SIN_ACCESO',
        restantesHoy: 0,
        cupoDiario,
        venceEn,
      };
    }

    if (venceEn && new Date(venceEn) < new Date()) {
      return {
        disponible: false,
        motivo: 'VENCIDO',
        restantesHoy: 0,
        cupoDiario,
        venceEn,
      };
    }

    if (mensajesHoy >= cupoDiario) {
      return {
        disponible: false,
        motivo: 'CUPO_AGOTADO',
        restantesHoy: 0,
        cupoDiario,
        venceEn,
      };
    }

    if (totalGlobalHoy >= topeGlobalDiario) {
      return {
        disponible: false,
        motivo: 'TOPE_GLOBAL',
        restantesHoy: 0,
        cupoDiario,
        venceEn,
      };
    }

    const restantesHoy = Math.max(
      0,
      Math.min(cupoDiario - mensajesHoy, topeGlobalDiario - totalGlobalHoy),
    );

    return {
      disponible: true,
      motivo: null,
      restantesHoy,
      cupoDiario,
      venceEn,
    };
  }

  /**
   * Normaliza y recorta el historial a máx. 8 turnos y 500 caracteres por turno.
   */
  prepararHistorial(historial?: Array<{ role: string; content: string }>): MensajeChat[] {
    if (!Array.isArray(historial)) return [];
    return historial
      .filter((t) => t && (t.role === 'user' || t.role === 'assistant') && typeof t.content === 'string')
      .slice(-8)
      .map((t) => ({
        role: t.role as 'user' | 'assistant',
        content: t.content.trim().slice(0, 500),
      }))
      .filter((t) => t.content.length > 0);
  }

  async enviarMensaje(usuarioId: string, dto: EnviarMensajeDto) {
    // 1. Validar acceso y estado inicial
    const estado = await this.getEstado(usuarioId);
    if (!estado.disponible) {
      if (estado.motivo === 'APAGADO' || estado.motivo === 'SIN_PROVEEDOR') {
        throw new HttpException(
          {
            statusCode: HttpStatus.SERVICE_UNAVAILABLE,
            error: {
              code: 'ASISTENTE_NO_DISPONIBLE',
              message: 'El asistente virtual no está disponible en este momento. Intenta más tarde.',
            },
          },
          HttpStatus.SERVICE_UNAVAILABLE,
        );
      }

      if (estado.motivo === 'CUPO_AGOTADO') {
        throw new HttpException(
          {
            statusCode: HttpStatus.TOO_MANY_REQUESTS,
            error: {
              code: 'CUPO_AGOTADO',
              message: 'Has alcanzado tu límite diario de mensajes con el asistente.',
            },
          },
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }

      if (estado.motivo === 'TOPE_GLOBAL') {
        throw new HttpException(
          {
            statusCode: HttpStatus.TOO_MANY_REQUESTS,
            error: {
              code: 'TOPE_GLOBAL',
              message: 'La clínica alcanzó el límite global diario del asistente. Vuelve mañana.',
            },
          },
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }

      throw new HttpException(
        {
          statusCode: HttpStatus.FORBIDDEN,
          error: {
            code: 'ASISTENTE_SIN_ACCESO',
            message: 'Tu acceso al asistente virtual no está habilitado o ha vencido.',
          },
        },
        HttpStatus.FORBIDDEN,
      );
    }

    const hoy = this.obtenerFechaLimaHoy();
    const { topeGlobalDiario } = await this.obtenerConfigGlobal();

    // 2. Asegurar registro del día e intentar reserva atómica de cupo
    await this.prisma.asistenteUso.upsert({
      where: { usuarioId_fecha: { usuarioId, fecha: hoy } },
      create: { usuarioId, fecha: hoy, mensajes: 0, tokensEntrada: 0, tokensSalida: 0 },
      update: {},
    });

    const reserva = await this.prisma.asistenteUso.updateMany({
      where: {
        usuarioId,
        fecha: hoy,
        mensajes: { lt: estado.cupoDiario },
      },
      data: {
        mensajes: { increment: 1 },
      },
    });

    if (reserva.count === 0) {
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          error: {
            code: 'CUPO_AGOTADO',
            message: 'Has alcanzado tu límite diario de mensajes con el asistente.',
          },
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // Helper para devolver el cupo reservado si algo falla antes de completar
    const devolverCupo = async () => {
      await this.prisma.asistenteUso.updateMany({
        where: { usuarioId, fecha: hoy, mensajes: { gt: 0 } },
        data: { mensajes: { decrement: 1 } },
      });
    };

    // 3. Verificar tope global tras la reserva
    const aggGlobal = await this.prisma.asistenteUso.aggregate({
      where: { fecha: hoy },
      _sum: { mensajes: true },
    });
    const totalGlobal = aggGlobal?._sum?.mensajes || 0;
    if (totalGlobal > topeGlobalDiario) {
      await devolverCupo();
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          error: {
            code: 'TOPE_GLOBAL',
            message: 'La clínica alcanzó el límite global diario del asistente. Vuelve mañana.',
          },
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // 4. Armar prompt y llamar al proveedor con timeout (sin registrar contenido en logs)
    try {
      const sistema = await this.promptService.construirPromptSistema();
      const historialLimpio = this.prepararHistorial(dto.historial);
      const mensajeDelimitado = this.promptService.delimitarMensajeUsuario(
        dto.mensaje.slice(0, 500),
      );

      const chatRes = await this.proveedorIA.chat({
        sistema,
        mensajes: [...historialLimpio, { role: 'user', content: mensajeDelimitado }],
        maxTokens: this.maxOutputTokens,
      });

      // 5. Registrar únicamente contadores de tokens usados
      const usoActualizado = await this.prisma.asistenteUso.update({
        where: { usuarioId_fecha: { usuarioId, fecha: hoy } },
        data: {
          tokensEntrada: { increment: Math.max(0, chatRes.tokensEntrada) },
          tokensSalida: { increment: Math.max(0, chatRes.tokensSalida) },
        },
      });

      const restantesHoy = Math.max(0, estado.cupoDiario - usoActualizado.mensajes);
      return {
        respuesta: chatRes.texto,
        restantesHoy,
      };
    } catch (err: any) {
      await devolverCupo();
      this.logger.warn(`Fallo del proveedor IA para usuario ${usuarioId}: ${err?.message || 'Error desconocido'}`);
      throw new HttpException(
        {
          statusCode: HttpStatus.SERVICE_UNAVAILABLE,
          error: {
            code: 'ASISTENTE_NO_DISPONIBLE',
            message: 'El asistente virtual no pudo responder en este momento. Tu mensaje no fue descontado de tu cupo.',
          },
        },
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }

  // --- MÉTODOS ADMIN ---

  async actualizarAccesoUsuario(
    adminId: string,
    targetUserId: string,
    dto: ActualizarAsistenteUsuarioDto,
    ip?: string,
  ) {
    const target = await this.prisma.usuario.findUnique({
      where: { id: targetUserId },
      select: { id: true, email: true, asistenteActivo: true, asistenteCupoDiario: true, asistenteVenceEn: true },
    });

    if (!target) {
      throw new NotFoundException('Usuario no encontrado');
    }

    const updated = await this.prisma.usuario.update({
      where: { id: targetUserId },
      data: {
        asistenteActivo: dto.activo,
        asistenteCupoDiario: dto.cupoDiario ?? target.asistenteCupoDiario,
        asistenteVenceEn:
          dto.venceEn === undefined
            ? target.asistenteVenceEn
            : dto.venceEn === null
            ? null
            : new Date(dto.venceEn),
      },
      select: {
        id: true,
        nombre: true,
        email: true,
        rol: true,
        asistenteActivo: true,
        asistenteCupoDiario: true,
        asistenteVenceEn: true,
      },
    });

    await this.auditService.log({
      actorId: adminId,
      accion: 'ASISTENTE_USUARIO_ACTUALIZADO',
      entidad: 'Usuario',
      entidadId: targetUserId,
      detalle: {
        activo: updated.asistenteActivo,
        cupoDiario: updated.asistenteCupoDiario,
        venceEn: updated.asistenteVenceEn,
      },
      ip,
    });

    return updated;
  }

  async getUsoAdmin() {
    const hoy = this.obtenerFechaLimaHoy();
    const [{ activo, topeGlobalDiario }, usosHoy] = await Promise.all([
      this.obtenerConfigGlobal(),
      this.prisma.asistenteUso.findMany({
        where: { fecha: hoy },
        include: {
          usuario: {
            select: { id: true, nombre: true, email: true, rol: true, asistenteCupoDiario: true },
          },
        },
        orderBy: { mensajes: 'desc' },
      }),
    ]);

    const totalMensajesHoy = usosHoy.reduce((acc, u) => acc + u.mensajes, 0);
    const totalTokensEntrada = usosHoy.reduce((acc, u) => acc + u.tokensEntrada, 0);
    const totalTokensSalida = usosHoy.reduce((acc, u) => acc + u.tokensSalida, 0);

    return {
      fecha: hoy.toISOString().split('T')[0],
      asistenteActivo: activo,
      topeGlobalDiario,
      totalMensajesHoy,
      totalTokensEntrada,
      totalTokensSalida,
      porUsuario: usosHoy.map((u) => ({
        usuarioId: u.usuarioId,
        nombre: u.usuario.nombre,
        email: u.usuario.email,
        rol: u.usuario.rol,
        mensajes: u.mensajes,
        cupoDiario: u.usuario.asistenteCupoDiario,
        tokensEntrada: u.tokensEntrada,
        tokensSalida: u.tokensSalida,
      })),
    };
  }

  async getAjustesAsistente() {
    return this.obtenerConfigGlobal();
  }

  async actualizarAjustesAdmin(
    adminId: string,
    dto: ActualizarAjustesAsistenteDto,
    ip?: string,
  ) {
    await Promise.all([
      this.prisma.configuracion.upsert({
        where: { clave: 'asistente_activo' },
        update: { valor: dto.activo },
        create: { clave: 'asistente_activo', valor: dto.activo },
      }),
      this.prisma.configuracion.upsert({
        where: { clave: 'asistente_tope_global_diario' },
        update: { valor: dto.topeGlobalDiario },
        create: { clave: 'asistente_tope_global_diario', valor: dto.topeGlobalDiario },
      }),
    ]);

    await this.auditService.log({
      actorId: adminId,
      accion: 'ASISTENTE_AJUSTES_ACTUALIZADOS',
      entidad: 'Configuracion',
      entidadId: 'asistente',
      detalle: {
        activo: dto.activo,
        topeGlobalDiario: dto.topeGlobalDiario,
      },
      ip,
    });

    return {
      activo: dto.activo,
      topeGlobalDiario: dto.topeGlobalDiario,
    };
  }
}
