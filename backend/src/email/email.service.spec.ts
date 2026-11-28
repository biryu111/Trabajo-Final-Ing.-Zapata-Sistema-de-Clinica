import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { HttpException, HttpStatus } from '@nestjs/common';
import { EmailService } from './email.service';
import { PrismaService } from '../prisma/prisma.service';
import { generarPlantillaVerificacion, generarPlantillaRestablecer } from './email.templates';

// Mock de Resend
const mockSend = jest.fn();
jest.mock('resend', () => {
  return {
    Resend: jest.fn().mockImplementation(() => ({
      emails: {
        send: mockSend,
      },
    })),
  };
});

describe('EmailService (Sección 3 - Lote 6)', () => {
  let service: EmailService;
  let prisma: PrismaService;
  let configService: ConfigService;

  const mockPrisma = {
    auditLog: {
      create: jest.fn().mockResolvedValue({ id: 'audit-1' }),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
  });

  describe('Plantillas de Correo', () => {
    it('generarPlantillaVerificacion incluye código de 6 dígitos, vigencia de 15 minutos y aviso UNSCH', () => {
      const { asunto, html, texto } = generarPlantillaVerificacion('123456');

      expect(asunto).toContain('Verificación de correo');
      expect(html).toContain('123456');
      expect(html).toContain('15 minutos');
      expect(html).toContain('UNSCH');
      expect(html).toContain('proyecto universitario');
      expect(texto).toContain('123456');
      expect(texto).toContain('15 minutos');
    });

    it('generarPlantillaRestablecer incluye código de 6 dígitos, vigencia de 15 minutos y aviso UNSCH', () => {
      const { asunto, html, texto } = generarPlantillaRestablecer('654321');

      expect(asunto).toContain('Recuperación de contraseña');
      expect(html).toContain('654321');
      expect(html).toContain('15 minutos');
      expect(html).toContain('UNSCH');
      expect(texto).toContain('654321');
      expect(texto).toContain('15 minutos');
    });
  });

  describe('Comportamiento en Desarrollo / Consola', () => {
    it('usa modo consola sin error si NODE_ENV !== production y no hay RESEND_API_KEY', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          EmailService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn((key: string) => {
                if (key === 'NODE_ENV') return 'development';
                if (key === 'RESEND_API_KEY') return undefined;
                if (key === 'EMAIL_FROM') return 'no-reply@clinicasaludbienestarintegral.site';
                return undefined;
              }),
            },
          },
          { provide: PrismaService, useValue: mockPrisma },
        ],
      }).compile();

      service = module.get<EmailService>(EmailService);

      const result = await service.enviar({
        para: 'test@usuario.com',
        asunto: 'Prueba',
        html: '<p>Hola</p>',
        texto: 'Hola',
      });

      expect(result.success).toBe(true);
      expect(result.id).toBe('mock-console-id');
    });
  });

  describe('Falla Cerrada en Producción', () => {
    it('responde 503 SERVICIO_CORREO_NO_DISPONIBLE si falta RESEND_API_KEY en producción', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          EmailService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn((key: string) => {
                if (key === 'NODE_ENV') return 'production';
                if (key === 'RESEND_API_KEY') return undefined;
                return undefined;
              }),
            },
          },
          { provide: PrismaService, useValue: mockPrisma },
        ],
      }).compile();

      service = module.get<EmailService>(EmailService);

      await expect(
        service.enviar({
          para: 'test@usuario.com',
          asunto: 'Prueba Prod',
          html: '<p>Hola</p>',
          texto: 'Hola',
        }),
      ).rejects.toThrow(
        expect.objectContaining({
          status: HttpStatus.SERVICE_UNAVAILABLE,
          message: 'SERVICIO_CORREO_NO_DISPONIBLE',
        }),
      );
    });
  });

  describe('Envío Exitoso y Manejo de Errores con Resend', () => {
    it('envía correo mediante Resend cuando la clave está configurada', async () => {
      mockSend.mockResolvedValueOnce({
        data: { id: 'resend-msg-123' },
        error: null,
      });

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          EmailService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn((key: string) => {
                if (key === 'RESEND_API_KEY') return 're_test_key_123';
                if (key === 'EMAIL_FROM') return 'no-reply@clinica.site';
                if (key === 'NODE_ENV') return 'production';
                return undefined;
              }),
            },
          },
          { provide: PrismaService, useValue: mockPrisma },
        ],
      }).compile();

      service = module.get<EmailService>(EmailService);

      const result = await service.enviar({
        para: 'paciente@gmail.com',
        asunto: 'Tu código',
        html: '<p>123456</p>',
        texto: '123456',
      });

      expect(result.success).toBe(true);
      expect(result.id).toBe('resend-msg-123');
      expect(mockSend).toHaveBeenCalledWith(
        expect.objectContaining({
          from: 'no-reply@clinica.site',
          to: 'paciente@gmail.com',
          subject: 'Tu código',
        }),
      );
    });

    it('registra en AuditLog y responde 502 amable si Resend falla', async () => {
      mockSend.mockResolvedValueOnce({
        data: null,
        error: { message: 'Daily quota exceeded' },
      });

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          EmailService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn((key: string) => {
                if (key === 'RESEND_API_KEY') return 're_test_key_123';
                if (key === 'NODE_ENV') return 'production';
                return undefined;
              }),
            },
          },
          { provide: PrismaService, useValue: mockPrisma },
        ],
      }).compile();

      service = module.get<EmailService>(EmailService);

      await expect(
        service.enviar({
          para: 'paciente@gmail.com',
          asunto: 'Tu código',
          html: '<p>123456</p>',
          texto: '123456',
        }),
      ).rejects.toThrow(
        expect.objectContaining({
          status: HttpStatus.BAD_GATEWAY,
          message: 'No pudimos enviar el correo, intenta en unos minutos',
        }),
      );

      expect(mockPrisma.auditLog.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          accion: 'ERROR_ENVIO_CORREO',
          entidad: 'Email',
          detalle: expect.objectContaining({
            para: 'paciente@gmail.com',
            error: 'Daily quota exceeded',
          }),
        }),
      });
    });
  });
});
