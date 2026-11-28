import {
  Injectable,
  Logger,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { EnviarEmailOptions, IEmailService } from './email.interface';
import { Resend } from 'resend';

@Injectable()
export class EmailService implements IEmailService {
  private readonly logger = new Logger(EmailService.name);
  private resendClient: Resend | null = null;
  private readonly defaultFrom: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const apiKey = this.configService.get<string>('RESEND_API_KEY');
    this.defaultFrom =
      this.configService.get<string>('EMAIL_FROM') ||
      'no-reply@clinicasaludbienestarintegral.site';

    if (apiKey) {
      this.resendClient = new Resend(apiKey);
    }
  }

  async enviar(options: EnviarEmailOptions): Promise<{ id?: string; success: boolean }> {
    const { para, asunto, html, texto } = options;
    const nodeEnv = this.configService.get<string>('NODE_ENV') || 'development';
    const isProduction = nodeEnv === 'production';

    // Falla cerrada en producción si falta la clave de Resend
    if (!this.resendClient) {
      if (isProduction) {
        this.logger.error('RESEND_API_KEY no está configurada en entorno de producción');
        throw new HttpException(
          {
            statusCode: HttpStatus.SERVICE_UNAVAILABLE,
            message: 'SERVICIO_CORREO_NO_DISPONIBLE',
            error: 'Servicio de correo no disponible',
          },
          HttpStatus.SERVICE_UNAVAILABLE,
        );
      }

      // Modo consola para desarrollo y pruebas locales
      this.logger.log(`[EmailService - Consola] Para: ${para} | Asunto: ${asunto}`);
      return { id: 'mock-console-id', success: true };
    }

    try {
      const response = await this.resendClient.emails.send({
        from: this.defaultFrom,
        to: para,
        subject: asunto,
        html,
        text: texto,
      });

      if (response.error) {
        throw new Error(response.error.message || 'Error en Resend');
      }

      return { id: response.data?.id, success: true };
    } catch (error: any) {
      // Registrar error en AuditLog sin incluir nunca el código en el log
      const safeErrorMsg = error?.message || 'Error desconocido al enviar correo';
      this.logger.error(`Error al enviar correo a ${para}: ${safeErrorMsg}`);

      try {
        await this.prisma.auditLog.create({
          data: {
            accion: 'ERROR_ENVIO_CORREO',
            entidad: 'Email',
            detalle: {
              para,
              asunto,
              error: safeErrorMsg,
            },
          },
        });
      } catch (auditErr) {
        this.logger.warn(`No se pudo registrar AuditLog para fallo de correo: ${auditErr}`);
      }

      throw new HttpException(
        {
          statusCode: HttpStatus.BAD_GATEWAY,
          message: 'No pudimos enviar el correo, intenta en unos minutos',
          error: 'Error del proveedor de correo',
        },
        HttpStatus.BAD_GATEWAY,
      );
    }
  }
}
