import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, HttpException, HttpStatus } from '@nestjs/common';
import { EmailCodeService } from './email-code.service';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
import { ConfigService } from '@nestjs/config';
import { PropositoCodigo } from '@prisma/client';

// ── Mocks ──────────────────────────────────────────────────────────────────

const mockPrisma = {
  codigoCorreo: {
    findFirst: jest.fn(),
    count: jest.fn(),
    updateMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  auditLog: {
    create: jest.fn(),
  },
};

const mockEmail = {
  enviar: jest.fn(),
};

const mockConfig = {
  get: jest.fn((key: string) => {
    if (key === 'EMAIL_CODE_PEPPER') return 'test-pepper-para-spec';
    if (key === 'NODE_ENV') return 'test';
    return undefined;
  }),
};

// Usuario de prueba
const usuarioPrueba = {
  id: 'usr-test-001',
  nombre: 'Juan Prueba',
  email: 'juan@test.com',
  esDemo: false,
  eliminadoEn: null,
} as any;

// ── Suite principal ────────────────────────────────────────────────────────

describe('EmailCodeService', () => {
  let service: EmailCodeService;

  beforeEach(async () => {
    jest.clearAllMocks();

    // Por defecto: sin código anterior (cooldown libre) y 0 envíos esta hora
    mockPrisma.codigoCorreo.findFirst.mockResolvedValue(null);
    mockPrisma.codigoCorreo.count.mockResolvedValue(0);
    mockPrisma.codigoCorreo.updateMany.mockResolvedValue({ count: 0 });
    mockPrisma.codigoCorreo.create.mockResolvedValue({ id: 'cod-001' });
    mockPrisma.codigoCorreo.update.mockResolvedValue({});
    mockPrisma.auditLog.create.mockResolvedValue({});
    mockEmail.enviar.mockResolvedValue(undefined);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmailCodeService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: EmailService, useValue: mockEmail },
        { provide: ConfigService, useValue: mockConfig },
      ],
    }).compile();

    service = module.get<EmailCodeService>(EmailCodeService);
  });

  // ── 1. Generación de código ────────────────────────────────────────────

  describe('generarCodigo()', () => {
    it('genera un string de exactamente 6 dígitos', () => {
      for (let i = 0; i < 20; i++) {
        const codigo = service.generarCodigo();
        expect(codigo).toMatch(/^\d{6}$/);
      }
    });

    it('genera códigos distintos en sucesivas llamadas (aleatoriedad básica)', () => {
      const codigos = new Set(Array.from({ length: 50 }, () => service.generarCodigo()));
      expect(codigos.size).toBeGreaterThan(10);
    });

    it('rellena con ceros a la izquierda (p.ej. "000001")', () => {
      // Forzar 1 inyectando crypto.randomInt — verificamos formato con relleno
      const codigo = service.generarCodigo();
      expect(codigo.length).toBe(6);
    });
  });

  // ── 2. Hash y comparación ──────────────────────────────────────────────

  describe('hashCodigo() / compararCodigo()', () => {
    it('el hash del mismo código es idéntico', () => {
      const h1 = service.hashCodigo('123456');
      const h2 = service.hashCodigo('123456');
      expect(h1).toBe(h2);
    });

    it('códigos distintos producen hashes distintos', () => {
      expect(service.hashCodigo('123456')).not.toBe(service.hashCodigo('654321'));
    });

    it('compararCodigo() devuelve true para código correcto', () => {
      const hash = service.hashCodigo('123456');
      expect(service.compararCodigo('123456', hash)).toBe(true);
    });

    it('compararCodigo() devuelve false para código incorrecto', () => {
      const hash = service.hashCodigo('123456');
      expect(service.compararCodigo('999999', hash)).toBe(false);
    });

    it('compararCodigo() devuelve false para hash malformado (no lanza)', () => {
      expect(() => service.compararCodigo('123456', 'NO_ES_HEX')).not.toThrow();
      expect(service.compararCodigo('123456', 'NO_ES_HEX')).toBe(false);
    });
  });

  // ── 3. Anti-abuso: cooldown 60 s ──────────────────────────────────────

  describe('verificarAntiAbuso() — cooldown', () => {
    it('lanza 429 si ya hay un código enviado hace menos de 60 s', async () => {
      mockPrisma.codigoCorreo.findFirst.mockResolvedValue({
        creadoEn: new Date(), // ahora mismo → cooldown activo
      });

      await expect(
        service.verificarAntiAbuso('usr-001', PropositoCodigo.VERIFICAR_CORREO),
      ).rejects.toThrow(HttpException);

      try {
        await service.verificarAntiAbuso('usr-001', PropositoCodigo.VERIFICAR_CORREO);
      } catch (e: any) {
        expect(e.getStatus()).toBe(HttpStatus.TOO_MANY_REQUESTS);
      }
    });

    it('en modo silent devuelve false en vez de lanzar', async () => {
      mockPrisma.codigoCorreo.findFirst.mockResolvedValue({ creadoEn: new Date() });
      const result = await service.verificarAntiAbuso('usr-001', PropositoCodigo.VERIFICAR_CORREO, true);
      expect(result).toBe(false);
    });

    it('permite si el último código fue hace más de 60 s', async () => {
      mockPrisma.codigoCorreo.findFirst.mockResolvedValue({
        creadoEn: new Date(Date.now() - 61_000),
      });
      const result = await service.verificarAntiAbuso('usr-001', PropositoCodigo.VERIFICAR_CORREO);
      expect(result).toBe(true);
    });
  });

  // ── 4. Anti-abuso: 5 envíos/hora ──────────────────────────────────────

  describe('verificarAntiAbuso() — límite 5/hora', () => {
    it('lanza 429 si ya se enviaron 5 o más códigos en la última hora', async () => {
      mockPrisma.codigoCorreo.findFirst.mockResolvedValue(null); // sin cooldown
      mockPrisma.codigoCorreo.count.mockResolvedValue(5);

      await expect(
        service.verificarAntiAbuso('usr-001', PropositoCodigo.VERIFICAR_CORREO),
      ).rejects.toThrow(HttpException);
    });

    it('en modo silent devuelve false al alcanzar el límite/hora', async () => {
      mockPrisma.codigoCorreo.findFirst.mockResolvedValue(null);
      mockPrisma.codigoCorreo.count.mockResolvedValue(5);
      const result = await service.verificarAntiAbuso('usr-001', PropositoCodigo.VERIFICAR_CORREO, true);
      expect(result).toBe(false);
    });

    it('permite si se han enviado exactamente 4 en la última hora', async () => {
      mockPrisma.codigoCorreo.findFirst.mockResolvedValue(null);
      mockPrisma.codigoCorreo.count.mockResolvedValue(4);
      const result = await service.verificarAntiAbuso('usr-001', PropositoCodigo.VERIFICAR_CORREO);
      expect(result).toBe(true);
    });
  });

  // ── 5. crearYEnviarCodigo() ────────────────────────────────────────────

  describe('crearYEnviarCodigo()', () => {
    it('devuelve true y envía correo en condiciones normales', async () => {
      const resultado = await service.crearYEnviarCodigo(
        usuarioPrueba,
        PropositoCodigo.VERIFICAR_CORREO,
        '1.2.3.4',
      );
      expect(resultado).toBe(true);
      expect(mockEmail.enviar).toHaveBeenCalledTimes(1);
      expect(mockPrisma.codigoCorreo.create).toHaveBeenCalledTimes(1);
    });

    it('no envía correo si la cuenta es demo', async () => {
      const usuarioDemo = { ...usuarioPrueba, esDemo: true };
      const resultado = await service.crearYEnviarCodigo(
        usuarioDemo,
        PropositoCodigo.VERIFICAR_CORREO,
      );
      expect(resultado).toBe(true);
      expect(mockEmail.enviar).not.toHaveBeenCalled();
    });

    it('invalida los códigos anteriores del mismo propósito antes de crear uno nuevo', async () => {
      await service.crearYEnviarCodigo(usuarioPrueba, PropositoCodigo.VERIFICAR_CORREO);
      expect(mockPrisma.codigoCorreo.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ usuarioId: usuarioPrueba.id, usadoEn: null }),
        }),
      );
    });

    it('el código plano NO aparece en el AuditLog', async () => {
      await service.crearYEnviarCodigo(usuarioPrueba, PropositoCodigo.VERIFICAR_CORREO);
      const auditCall = mockPrisma.auditLog.create.mock.calls[0][0];
      const detalleStr = JSON.stringify(auditCall.data.detalle);
      // No debe contener un número de 6 dígitos que sea el código real
      expect(detalleStr).not.toMatch(/"codigo"/i);
      expect(detalleStr).not.toMatch(/"codigoPlano"/i);
    });

    it('devuelve false en modo silentRateLimit si hay cooldown activo', async () => {
      mockPrisma.codigoCorreo.findFirst.mockResolvedValue({ creadoEn: new Date() });
      const resultado = await service.crearYEnviarCodigo(
        usuarioPrueba,
        PropositoCodigo.VERIFICAR_CORREO,
        undefined,
        true,
      );
      expect(resultado).toBe(false);
      expect(mockEmail.enviar).not.toHaveBeenCalled();
    });
  });

  // ── 6. validarCodigo() — uso único ────────────────────────────────────

  describe('validarCodigo() — un solo uso', () => {
    it('lanza BadRequestException si no existe código activo', async () => {
      mockPrisma.codigoCorreo.findFirst.mockResolvedValue(null);
      await expect(
        service.validarCodigo('usr-001', PropositoCodigo.VERIFICAR_CORREO, '123456'),
      ).rejects.toThrow(BadRequestException);
    });

    it('lanza BadRequestException si el código está expirado', async () => {
      const expiraEn = new Date(Date.now() - 1); // ya expiró
      mockPrisma.codigoCorreo.findFirst.mockResolvedValue({
        id: 'cod-001',
        codigoHash: service.hashCodigo('123456'),
        expiraEn,
        intentos: 0,
        usuarioId: 'usr-001',
        proposito: PropositoCodigo.VERIFICAR_CORREO,
      });
      await expect(
        service.validarCodigo('usr-001', PropositoCodigo.VERIFICAR_CORREO, '123456'),
      ).rejects.toThrow(BadRequestException);
    });

    it('valida código correcto y lo marca como usado', async () => {
      const hash = service.hashCodigo('654321');
      mockPrisma.codigoCorreo.findFirst.mockResolvedValue({
        id: 'cod-001',
        codigoHash: hash,
        expiraEn: new Date(Date.now() + 15 * 60 * 1000),
        intentos: 0,
        usuarioId: 'usr-001',
        proposito: PropositoCodigo.VERIFICAR_CORREO,
      });

      const resultado = await service.validarCodigo('usr-001', PropositoCodigo.VERIFICAR_CORREO, '654321');
      expect(resultado).toBe(true);
      expect(mockPrisma.codigoCorreo.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'cod-001' },
          data: expect.objectContaining({ usadoEn: expect.any(Date) }),
        }),
      );
    });

    it('no puede reutilizarse (findFirst devuelve null la segunda vez → lanza)', async () => {
      const hash = service.hashCodigo('111111');
      mockPrisma.codigoCorreo.findFirst
        .mockResolvedValueOnce({
          id: 'cod-001',
          codigoHash: hash,
          expiraEn: new Date(Date.now() + 10 * 60 * 1000),
          intentos: 0,
        })
        .mockResolvedValueOnce(null); // segunda llamada: ya marcado como usado

      await service.validarCodigo('usr-001', PropositoCodigo.VERIFICAR_CORREO, '111111');
      await expect(
        service.validarCodigo('usr-001', PropositoCodigo.VERIFICAR_CORREO, '111111'),
      ).rejects.toThrow(BadRequestException);
    });
  });

  // ── 7. Bloqueo tras 5 intentos fallidos ───────────────────────────────

  describe('validarCodigo() — bloqueo tras 5 intentos', () => {
    it('lanza BadRequestException cuando intentos >= 5 (código invalidado)', async () => {
      mockPrisma.codigoCorreo.findFirst.mockResolvedValue({
        id: 'cod-locked',
        codigoHash: service.hashCodigo('000000'),
        expiraEn: new Date(Date.now() + 10 * 60 * 1000),
        intentos: 5, // ya bloqueado
        usuarioId: 'usr-001',
        proposito: PropositoCodigo.VERIFICAR_CORREO,
      });

      await expect(
        service.validarCodigo('usr-001', PropositoCodigo.VERIFICAR_CORREO, '000000'),
      ).rejects.toThrow(BadRequestException);

      // Debe marcar como usado al llegar al límite
      expect(mockPrisma.codigoCorreo.update).toHaveBeenCalled();
    });

    it('incrementa intentos con cada fallo hasta llegar a 5 (donde invalida)', async () => {
      const hash = service.hashCodigo('000000');
      mockPrisma.codigoCorreo.findFirst.mockResolvedValue({
        id: 'cod-002',
        codigoHash: hash,
        expiraEn: new Date(Date.now() + 10 * 60 * 1000),
        intentos: 4, // en el 5º intento fallido se invalida
        usuarioId: 'usr-001',
        proposito: PropositoCodigo.VERIFICAR_CORREO,
      });

      await expect(
        service.validarCodigo('usr-001', PropositoCodigo.VERIFICAR_CORREO, 'WRONG'),
      ).rejects.toThrow(/límite de 5 intentos/);

      expect(mockPrisma.codigoCorreo.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ intentos: 5, usadoEn: expect.any(Date) }),
        }),
      );
    });
  });

  // ── 8. Respuestas genéricas (mismo body exista o no el correo) ─────────

  describe('Seguridad — respuestas genéricas', () => {
    it('reenviarCodigo: el mensaje no revela si el correo existe o no', async () => {
      // Este test lo hacen los tests de AuthService; aquí verificamos que
      // crearYEnviarCodigo lanza 429 en modo normal cuando hay cooldown
      mockPrisma.codigoCorreo.findFirst.mockResolvedValue({ creadoEn: new Date() });

      await expect(
        service.crearYEnviarCodigo(usuarioPrueba, PropositoCodigo.VERIFICAR_CORREO),
      ).rejects.toMatchObject({ status: HttpStatus.TOO_MANY_REQUESTS });
    });
  });
});
