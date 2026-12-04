import { RedisService } from './redis.service';

describe('RedisService (Resiliencia y Circuit Breaker)', () => {
  let service: RedisService;
  let mockUpstash: { get: jest.Mock; set: jest.Mock; del: jest.Mock; keys: jest.Mock };

  beforeEach(() => {
    service = new RedisService();
    mockUpstash = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
      keys: jest.fn(),
    };
    (service as any).upstashClient = mockUpstash;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('abre el circuito tras 5 fallos seguidos, usa respaldo en memoria y reporta estado degradado', async () => {
    const errWithCause = Object.assign(new Error('fetch failed'), {
      cause: { code: 'ECONNRESET', message: 'socket hang up https://secret-url.upstash.io' },
    });
    mockUpstash.get.mockRejectedValue(errWithCause);
    const errorSpy = jest.spyOn((service as any).logger, 'error').mockImplementation(() => {});
    const warnSpy = jest.spyOn((service as any).logger, 'warn').mockImplementation(() => {});

    // Guardar un valor en respaldo en memoria primero (fallará Upstash pero queda en memoria)
    mockUpstash.set.mockRejectedValueOnce(errWithCause);
    await service.set('clave:test', 'valor-respaldo', 60); // fallo 1

    // 4 fallos más con get -> total 5 fallos seguidos
    for (let i = 0; i < 4; i++) {
      const val = await service.get('clave:test');
      expect(val).toBe('valor-respaldo');
    }

    expect(service.getHealthStatus()).toBe('degradado');
    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('Circuito Redis ABIERTO'));

    // Verificar que las URLs se ocultan en logs
    const allLogs = warnSpy.mock.calls.map((c) => c[0]).join(' ');
    expect(allLogs).toContain('ECONNRESET');
    expect(allLogs).not.toContain('secret-url.upstash.io');

    // Con el circuito abierto, no debe volver a llamar a mockUpstash.get
    mockUpstash.get.mockClear();
    const cachedVal = await service.get('clave:test');
    expect(cachedVal).toBe('valor-respaldo');
    expect(mockUpstash.get).not.toHaveBeenCalled();
  });

  it('cierra el circuito cuando expiran los 30s y Redis vuelve a responder', async () => {
    const logSpy = jest.spyOn((service as any).logger, 'log').mockImplementation(() => {});
    jest.spyOn((service as any).logger, 'warn').mockImplementation(() => {});
    jest.spyOn((service as any).logger, 'error').mockImplementation(() => {});

    mockUpstash.get.mockRejectedValue(new Error('fetch failed'));
    for (let i = 0; i < 5; i++) {
      await service.get('k');
    }
    expect(service.getHealthStatus()).toBe('degradado');

    // Simular que pasaron 31 segundos
    (service as any).circuitOpenUntil = Date.now() - 1000;
    mockUpstash.get.mockResolvedValueOnce('recuperado');

    const res = await service.get('k');
    expect(res).toBe('recuperado');
    expect(service.getHealthStatus()).toBe('ok');
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('Circuito Redis CERRADO'));
  });
});
