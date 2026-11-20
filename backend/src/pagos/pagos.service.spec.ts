import { Test, TestingModule } from '@nestjs/testing';
import { PagosService } from './pagos.service';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import { NotificationsService } from '../notifications/notifications.service';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Decimal } from '@prisma/client/runtime/library';
import { CreatePagoDto } from './pagos.dto';
import { validate } from 'class-validator';

describe('PagosService (Unit Tests)', () => {
  let service: PagosService;
  let prisma: any;
  let redis: any;
  let audit: any;
  let notifications: any;

  const mockPrisma = {
    cita: {
      findUnique: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
    },
    usuario: {
      findUnique: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
    pago: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      updateMany: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  const mockRedis = {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    delByPattern: jest.fn(),
  };

  const mockAudit = {
    log: jest.fn().mockResolvedValue({ id: 'audit-1' }),
  };

  const mockNotifications = {
    create: jest.fn().mockResolvedValue({ id: 'notif-1' }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PagosService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: RedisService, useValue: mockRedis },
        { provide: AuditService, useValue: mockAudit },
        { provide: NotificationsService, useValue: mockNotifications },
      ],
    }).compile();

    service = module.get<PagosService>(PagosService);
    prisma = module.get(PrismaService);
    redis = module.get(RedisService);
    audit = module.get(AuditService);
    notifications = module.get(NotificationsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Invariante de seguridad de tarjeta: CreatePagoDto', () => {
    it('el body del pago solo contiene citaId y ninguna columna de tarjeta', async () => {
      const dto = new CreatePagoDto();
      dto.citaId = 'cita-123';

      const errors = await validate(dto);
      expect(errors.length).toBe(0);

      // Verify dto keys
      const keys = Object.keys(dto);
      expect(keys).toEqual(['citaId']);
      expect(keys).not.toContain('numeroTarjeta');
      expect(keys).not.toContain('cvv');
      expect(keys).not.toContain('fechaExpiracion');
      expect(keys).not.toContain('titular');
    });
  });

  describe('pagar', () => {
    const userId = 'user-paciente-1';
    const citaId = 'cita-1';

    it('debe lanzar NotFoundException si la cita no existe', async () => {
      prisma.cita.findUnique.mockResolvedValue(null);
      await expect(service.pagar(userId, citaId)).rejects.toThrow(NotFoundException);
    });

    it('debe lanzar ForbiddenException si la cita pertenece a otro paciente (403)', async () => {
      prisma.cita.findUnique.mockResolvedValue({
        id: citaId,
        pacienteId: 'otro-paciente',
        doctor: { nombre: 'Dr. House' },
      });
      await expect(service.pagar(userId, citaId)).rejects.toThrow(ForbiddenException);
    });

    it('debe lanzar BadRequestException si la cita está cancelada (400)', async () => {
      prisma.cita.findUnique.mockResolvedValue({
        id: citaId,
        pacienteId: userId,
        estado: 'CANCELADA',
        doctor: { nombre: 'Dr. House' },
      });
      await expect(service.pagar(userId, citaId)).rejects.toThrow(BadRequestException);
    });

    it('es idempotente: si ya está pagada retorna el pago existente sin duplicar', async () => {
      const existingPago = { id: 'pago-existente', citaId, monto: new Decimal(80), estado: 'PAGADO' };
      prisma.cita.findUnique.mockResolvedValue({
        id: citaId,
        pacienteId: userId,
        estado: 'CONFIRMADA',
        estadoPago: 'PAGADO',
        pago: existingPago,
        doctor: { nombre: 'Dr. House' },
      });

      const res = await service.pagar(userId, citaId);
      expect(res).toEqual(existingPago);
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('debe registrar el pago en transacción y emitir notificación y auditoría', async () => {
      const mockCita = {
        id: citaId,
        pacienteId: userId,
        estado: 'CONFIRMADA',
        estadoPago: 'PENDIENTE',
        monto: new Decimal(80),
        doctor: { nombre: 'Dr. House' },
      };
      prisma.cita.findUnique.mockResolvedValue(mockCita);

      const nuevoPago = {
        id: 'pago-nuevo',
        citaId,
        pacienteId: userId,
        monto: new Decimal(80),
        metodo: 'DEMO',
        estado: 'PAGADO',
      };

      prisma.$transaction.mockImplementation(async (cb: any) => {
        const tx = {
          pago: { create: jest.fn().mockResolvedValue(nuevoPago) },
          cita: { update: jest.fn().mockResolvedValue({ ...mockCita, estadoPago: 'PAGADO' }) },
        };
        return cb(tx);
      });

      const res = await service.pagar(userId, citaId, '127.0.0.1');

      expect(res).toEqual(nuevoPago);
      expect(notifications.create).toHaveBeenCalledWith(
        expect.objectContaining({
          usuarioId: userId,
          tipo: 'CITA',
        }),
      );
      expect(audit.log).toHaveBeenCalledWith(
        expect.objectContaining({
          accion: 'PAGO_DEMO',
          entidad: 'Pago',
        }),
      );
      expect(redis.delByPattern).toHaveBeenCalledWith('admin:metricas:*');
      expect(redis.delByPattern).toHaveBeenCalledWith('admin:ganancias:*');
    });
  });

  describe('getMisPagos', () => {
    it('debe devolver resumen con citas pendientes, pagadas, gratis y total pendiente', async () => {
      prisma.usuario.findUnique.mockResolvedValue({ consultasGratis: 2 });
      prisma.cita.findMany.mockResolvedValue([
        { id: 'c1', estadoPago: 'PENDIENTE', estado: 'CONFIRMADA', monto: new Decimal(60) },
        { id: 'c2', estadoPago: 'PENDIENTE', estado: 'CONFIRMADA', monto: new Decimal(80) },
        { id: 'c3', estadoPago: 'PAGADO', estado: 'CONFIRMADA', monto: new Decimal(100) },
        { id: 'c4', estadoPago: 'GRATIS', estado: 'CONFIRMADA', monto: new Decimal(0) },
      ]);

      const res = await service.getMisPagos('u-1');
      expect(res.consultasGratis).toBe(2);
      expect(res.citasPendientes.length).toBe(2);
      expect(res.citasPagadas.length).toBe(1);
      expect(res.citasGratis.length).toBe(1);
      expect(res.totalPendiente).toBe('140');
    });
  });
});
