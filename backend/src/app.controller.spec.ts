import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { PrismaService } from './prisma/prisma.service';
import { RedisService } from './redis/redis.service';

describe('AppController (Unit Tests)', () => {
  let controller: AppController;
  let prisma: any;
  let redis: any;

  const mockPrisma = {
    doctor: { count: jest.fn().mockResolvedValue(28) },
    especialidad: { count: jest.fn().mockResolvedValue(15) },
    usuario: { count: jest.fn().mockResolvedValue(65) },
    cita: { count: jest.fn().mockResolvedValue(180) },
    eventoSalud: {
      findMany: jest.fn().mockResolvedValue([
        {
          id: 'ev-1',
          titulo: 'Día Mundial contra el Cáncer',
          fecha: new Date('2026-02-04'),
          categoria: 'Prevención',
        },
      ]),
    },
  };

  const mockRedis = {
    get: jest.fn().mockResolvedValue(null),
    set: jest.fn().mockResolvedValue(undefined),
    getHealthStatus: jest.fn().mockReturnValue('ok'),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        { provide: PrismaService, useValue: mockPrisma },
        { provide: RedisService, useValue: mockRedis },
      ],
    }).compile();

    controller = module.get<AppController>(AppController);
    prisma = module.get(PrismaService);
    redis = module.get(RedisService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('getHealth retorna status ok, estado de redis y nombre del servicio', () => {
    const res = controller.getHealth();
    expect(res.status).toBe('ok');
    expect(res.redis).toBe('ok');
    expect(res.service).toBe('Sistema de Gestión Clínica Backend API');
  });

  it('getResumenPublico devuelve cifras y almacena en caché Redis', async () => {
    const res = await controller.getResumenPublico();
    expect(res.doctores).toBe(28);
    expect(res.especialidades).toBe(15);
    expect(res.pacientes).toBe(65);
    expect(res.citas).toBe(180);
    expect(redis.set).toHaveBeenCalledWith(
      'publico:resumen',
      expect.any(String),
      300,
    );
  });

  it('getEventosSalud retorna lista de eventos de salud', async () => {
    const res = await controller.getEventosSalud();
    expect(res.length).toBe(1);
    expect(res[0].titulo).toBe('Día Mundial contra el Cáncer');
  });
});
