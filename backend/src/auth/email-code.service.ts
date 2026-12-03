import {
  Injectable,
  Logger,
  BadRequestException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
import {
  generarPlantillaVerificacion,
  generarPlantillaRestablecer,
} from '../email/email.templates';
import { PropositoCodigo, Usuario } from '@prisma/client';
import * as crypto from 'crypto';

@Injectable()
export class EmailCodeService {
  private readonly logger = new Logger(EmailCodeService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly emailService: EmailService,
    private readonly configService: ConfigService,
  ) {
    // Validar clave en producción al inicio
    this.validarPepper();
  }

  private validarPepper(): string {
    const pepper =
      this.configService.get<string>('EMAIL_CODE_PEPPER') ||
      process.env.EMAIL_CODE_PEPPER;
    const nodeEnv =
      this.configService.get<string>('NODE_ENV') ||
      process.env.NODE_ENV ||
      'development';

    if (!pepper) {
      if (nodeEnv === 'production') {
        const errorMsg =
          'CRÍTICO: EMAIL_CODE_PEPPER no está definido en entorno de producción. La aplicación no puede arrancar de forma segura.';
        this.logger.error(errorMsg);
        throw new Error(errorMsg);
      }
      return 'dev-test-email-code-pepper-secret-2026';
    }
    return pepper;
  }

  generarCodigo(): string {
    // Generación criptográfica segura de 6 dígitos
    const num = crypto.randomInt(0, 1_000_000);
    return num.toString().padStart(6, '0');
  }

  hashCodigo(codigo: string): string {
    const pepper = this.validarPepper();
    return crypto.createHmac('sha256', pepper).update(codigo).digest('hex');
  }

  compararCodigo(codigoEntrada: string, hashGuardado: string): boolean {
    try {
      const hashCalculado = this.hashCodigo(codigoEntrada.trim());
      const bufA = Buffer.from(hashCalculado, 'hex');
      const bufB = Buffer.from(hashGuardado, 'hex');

      if (bufA.length !== bufB.length) return false;
      return crypto.timingSafeEqual(bufA, bufB);
    } catch {
      return false;
    }
  }

  async verificarAntiAbuso(
    usuarioId: string,
    proposito: PropositoCodigo,
    silent = false,
  ): Promise<boolean> {
    const unMinutoAtras = new Date(Date.now() - 60 * 1000);
    const unaHoraAtras = new Date(Date.now() - 60 * 60 * 1000);

    // 1. Cooldown de 60 segundos entre reenvíos
    const ultimoCodigo = await this.prisma.codigoCorreo.findFirst({
      where: { usuarioId, proposito },
      orderBy: { creadoEn: 'desc' },
    });

    if (ultimoCodigo && ultimoCodigo.creadoEn > unMinutoAtras) {
      const segundosRestantes = Math.ceil(
        (ultimoCodigo.creadoEn.getTime() + 60 * 1000 - Date.now()) / 1000,
      );
      if (silent) return false;
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message: `Por favor espera ${segundosRestantes} segundos antes de solicitar otro código.`,
          retryAfterSeconds: segundosRestantes,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // 2. Tope de 5 envíos por hora
    const enviosUltimaHora = await this.prisma.codigoCorreo.count({
      where: {
        usuarioId,
        proposito,
        creadoEn: { gte: unaHoraAtras },
      },
    });

    if (enviosUltimaHora >= 5) {
      if (silent) return false;
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message:
            'Has alcanzado el límite máximo de 5 códigos por hora. Por favor intenta más tarde.',
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    return true;
  }

  async crearYEnviarCodigo(
    usuario: Usuario,
    proposito: PropositoCodigo,
    ip?: string,
    silentRateLimit = false,
  ): Promise<boolean> {
    // Si la cuenta es demo, nunca se envían códigos
    if (usuario.esDemo) return true;

    // Verificar anti-abuso
    const canSend = await this.verificarAntiAbuso(usuario.id, proposito, silentRateLimit);
    if (!canSend && silentRateLimit) {
      return false;
    }

    const codigoPlano = this.generarCodigo();
    const codigoHash = this.hashCodigo(codigoPlano);
    const expiraEn = new Date(Date.now() + 15 * 60 * 1000); // 15 minutos

    // Invalidar códigos anteriores no usados para este propósito
    await this.prisma.codigoCorreo.updateMany({
      where: {
        usuarioId: usuario.id,
        proposito,
        usadoEn: null,
      },
      data: {
        usadoEn: new Date(),
      },
    });

    // Guardar nuevo código
    await this.prisma.codigoCorreo.create({
      data: {
        usuarioId: usuario.id,
        proposito,
        codigoHash,
        expiraEn,
        intentos: 0,
      },
    });

    // Preparar plantilla según propósito
    const emailData =
      proposito === PropositoCodigo.VERIFICAR_CORREO
        ? generarPlantillaVerificacion(codigoPlano)
        : generarPlantillaRestablecer(codigoPlano);

    // Enviar correo
    await this.emailService.enviar({
      para: usuario.email,
      asunto: emailData.asunto,
      html: emailData.html,
      texto: emailData.texto,
    });

    // Registrar en AuditLog sin el código
    await this.prisma.auditLog.create({
      data: {
        actorId: usuario.id,
        accion: 'CODIGO_ENVIADO',
        entidad: 'CodigoCorreo',
        detalle: {
          proposito,
          email: usuario.email,
          expiraEn,
        },
        ip,
      },
    });

    return true;
  }

  async validarCodigo(
    usuarioId: string,
    proposito: PropositoCodigo,
    codigoPlano: string,
    ip?: string,
  ): Promise<boolean> {
    // Buscar el código activo más reciente
    const registro = await this.prisma.codigoCorreo.findFirst({
      where: {
        usuarioId,
        proposito,
        usadoEn: null,
      },
      orderBy: { creadoEn: 'desc' },
    });

    if (!registro) {
      await this.prisma.auditLog.create({
        data: {
          actorId: usuarioId,
          accion: 'CODIGO_VENCIDO',
          entidad: 'CodigoCorreo',
          detalle: { proposito, motivo: 'Código no encontrado o ya utilizado' },
          ip,
        },
      });
      throw new BadRequestException('El código es inválido o ya ha sido utilizado.');
    }

    // Verificar vencimiento
    if (new Date() > registro.expiraEn) {
      await this.prisma.codigoCorreo.update({
        where: { id: registro.id },
        data: { usadoEn: new Date() },
      });

      await this.prisma.auditLog.create({
        data: {
          actorId: usuarioId,
          accion: 'CODIGO_VENCIDO',
          entidad: 'CodigoCorreo',
          detalle: { proposito, expiraEn: registro.expiraEn },
          ip,
        },
      });
      throw new BadRequestException('El código ha expirado (validez de 15 minutos). Solicita uno nuevo.');
    }

    // Verificar si ya superó los 5 intentos fallidos
    if (registro.intentos >= 5) {
      await this.prisma.codigoCorreo.update({
        where: { id: registro.id },
        data: { usadoEn: new Date() },
      });

      await this.prisma.auditLog.create({
        data: {
          actorId: usuarioId,
          accion: 'CODIGO_INCORRECTO',
          entidad: 'CodigoCorreo',
          detalle: { proposito, motivo: 'Límite de 5 intentos superado' },
          ip,
        },
      });
      throw new BadRequestException(
        'El código ha sido invalidado tras 5 intentos fallidos. Solicita uno nuevo.',
      );
    }

    // Comparación en tiempo constante
    const esValido = this.compararCodigo(codigoPlano, registro.codigoHash);

    if (!esValido) {
      const nuevosIntentos = registro.intentos + 1;
      const invalidar = nuevosIntentos >= 5;

      await this.prisma.codigoCorreo.update({
        where: { id: registro.id },
        data: {
          intentos: nuevosIntentos,
          usadoEn: invalidar ? new Date() : null,
        },
      });

      await this.prisma.auditLog.create({
        data: {
          actorId: usuarioId,
          accion: 'CODIGO_INCORRECTO',
          entidad: 'CodigoCorreo',
          detalle: {
            proposito,
            intento: nuevosIntentos,
            bloqueado: invalidar,
          },
          ip,
        },
      });

      const intentosRestantes = 5 - nuevosIntentos;
      if (invalidar) {
        throw new BadRequestException(
          'Código incorrecto. Has alcanzado el límite de 5 intentos y el código fue invalidado.',
        );
      }
      throw new BadRequestException(
        `Código incorrecto. Te quedan ${intentosRestantes} ${intentosRestantes === 1 ? 'intento' : 'intentos'}.`,
      );
    }

    // Código correcto: marcar como usado inmediatamente (un solo uso)
    await this.prisma.codigoCorreo.update({
      where: { id: registro.id },
      data: { usadoEn: new Date() },
    });

    return true;
  }
}
