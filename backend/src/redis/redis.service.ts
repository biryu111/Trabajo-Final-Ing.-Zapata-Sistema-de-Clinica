import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { Redis as UpstashRedis } from '@upstash/redis';
import IORedis from 'ioredis';

const REDIS_TIMEOUT_MS = 1500;
const CIRCUIT_FAILURE_THRESHOLD = 5;
const CIRCUIT_OPEN_MS = 30_000;

@Injectable()
export class RedisService implements OnModuleInit {
  private readonly logger = new Logger(RedisService.name);
  private upstashClient: UpstashRedis | null = null;
  private ioRedisClient: IORedis | null = null;
  private inMemoryCache = new Map<string, { value: string; expiresAt: number }>();

  // Estado del interruptor de circuito (Circuit Breaker)
  private consecutiveFailures = 0;
  private circuitOpenUntil = 0;
  private wasCircuitOpen = false;

  async onModuleInit() {
    const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
    const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

    if (upstashUrl && upstashToken) {
      try {
        this.upstashClient = new UpstashRedis({
          url: upstashUrl,
          token: upstashToken,
        });
        this.logger.log('Conectado exitosamente a Upstash Redis (REST Cloud)');
        return;
      } catch (err: any) {
        this.logger.warn(`Error inicializando Upstash Redis: ${this.extraerCausaSegura(err)}`);
      }
    }

    const redisUrl = process.env.REDIS_URL;
    if (redisUrl) {
      try {
        this.ioRedisClient = new IORedis(redisUrl, {
          lazyConnect: true,
          maxRetriesPerRequest: 1,
          retryStrategy: () => null,
        });
        await this.ioRedisClient.connect().catch(() => null);
        this.logger.log('Conectado a Redis mediante IORedis');
        return;
      } catch (err: any) {
        this.logger.warn(`IORedis no disponible (${this.extraerCausaSegura(err)}). Usando caché en memoria.`);
      }
    }

    this.logger.log('Usando caché en memoria de respaldo.');
  }

  /**
   * Extrae la causa real del error (cause.code / message) eliminando cualquier URL o token.
   */
  private extraerCausaSegura(err: any): string {
    const code = err?.cause?.code || err?.code;
    const causeMsg = err?.cause?.message;
    const rawMsg = causeMsg || err?.message || 'Error desconocido';
    const sanitized = String(rawMsg)
      .replace(/https?:\/\/[^\s]+/gi, '[URL_OCULTA]')
      .replace(/Bearer\s+[^\s]+/gi, 'Bearer [TOKEN_OCULTO]');
    return code ? `${code}: ${sanitized}` : sanitized;
  }

  private isCircuitOpen(): boolean {
    if (this.circuitOpenUntil === 0) return false;
    if (Date.now() < this.circuitOpenUntil) {
      return true;
    }
    // Ventana de enfriamiento expirada: permitir un reintento (half-open)
    return false;
  }

  private recordSuccess() {
    if (this.wasCircuitOpen || this.consecutiveFailures >= CIRCUIT_FAILURE_THRESHOLD) {
      this.logger.log('Circuito Redis CERRADO: conexión con Upstash/Redis restablecida.');
    }
    this.consecutiveFailures = 0;
    this.circuitOpenUntil = 0;
    this.wasCircuitOpen = false;
  }

  private recordFailure(operacion: string, err: any) {
    this.consecutiveFailures += 1;
    const causa = this.extraerCausaSegura(err);
    this.logger.warn(`Error ${operacion} en Redis/Upstash (${this.consecutiveFailures}/${CIRCUIT_FAILURE_THRESHOLD}): ${causa}`);

    if (this.consecutiveFailures >= CIRCUIT_FAILURE_THRESHOLD) {
      this.circuitOpenUntil = Date.now() + CIRCUIT_OPEN_MS;
      if (!this.wasCircuitOpen) {
        this.wasCircuitOpen = true;
        this.logger.error(
          `Circuito Redis ABIERTO durante 30s tras ${CIRCUIT_FAILURE_THRESHOLD} fallos consecutivos; usando respaldo en memoria.`,
        );
      }
    }
  }

  private async withTimeout<T>(promise: Promise<T>): Promise<T> {
    let timer: NodeJS.Timeout | undefined;
    try {
      return await Promise.race([
        promise,
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error('REDIS_TIMEOUT_1500MS')), REDIS_TIMEOUT_MS);
        }),
      ]);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  getHealthStatus(): 'ok' | 'degradado' {
    if (this.isCircuitOpen() || this.consecutiveFailures > 0) {
      return 'degradado';
    }
    return 'ok';
  }

  async get(key: string): Promise<string | null> {
    if (this.upstashClient && !this.isCircuitOpen()) {
      try {
        const val = await this.withTimeout(this.upstashClient.get<any>(key));
        this.recordSuccess();
        if (val === null || val === undefined) return null;
        return typeof val === 'string' ? val : JSON.stringify(val);
      } catch (err: any) {
        this.recordFailure('leyendo', err);
      }
    } else if (this.ioRedisClient && !this.isCircuitOpen()) {
      try {
        const val = await this.withTimeout(this.ioRedisClient.get(key));
        this.recordSuccess();
        return val;
      } catch (err: any) {
        this.recordFailure('leyendo', err);
      }
    }

    const item = this.inMemoryCache.get(key);
    if (!item) return null;
    if (Date.now() > item.expiresAt) {
      this.inMemoryCache.delete(key);
      return null;
    }
    return item.value;
  }

  async set(key: string, value: string, ttlSeconds: number = 60): Promise<void> {
    // Guardar siempre también en respaldo en memoria para continuidad inmediata si cae Redis
    this.inMemoryCache.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });

    if (this.upstashClient && !this.isCircuitOpen()) {
      try {
        await this.withTimeout(this.upstashClient.set(key, value, { ex: ttlSeconds }));
        this.recordSuccess();
        return;
      } catch (err: any) {
        this.recordFailure('escribiendo', err);
      }
    } else if (this.ioRedisClient && !this.isCircuitOpen()) {
      try {
        await this.withTimeout(this.ioRedisClient.set(key, value, 'EX', ttlSeconds));
        this.recordSuccess();
        return;
      } catch (err: any) {
        this.recordFailure('escribiendo', err);
      }
    }
  }

  async del(key: string): Promise<void> {
    this.inMemoryCache.delete(key);

    if (this.upstashClient && !this.isCircuitOpen()) {
      try {
        await this.withTimeout(this.upstashClient.del(key));
        this.recordSuccess();
      } catch (err: any) {
        this.recordFailure('eliminando', err);
      }
    } else if (this.ioRedisClient && !this.isCircuitOpen()) {
      try {
        await this.withTimeout(this.ioRedisClient.del(key));
        this.recordSuccess();
      } catch (err: any) {
        this.recordFailure('eliminando', err);
      }
    }
  }

  async delByPattern(pattern: string): Promise<void> {
    const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$');
    for (const key of this.inMemoryCache.keys()) {
      if (regex.test(key)) {
        this.inMemoryCache.delete(key);
      }
    }

    if (this.upstashClient && !this.isCircuitOpen()) {
      try {
        const keys = await this.withTimeout(this.upstashClient.keys(pattern));
        if (keys && keys.length > 0) {
          await this.withTimeout(this.upstashClient.del(...keys));
        }
        this.recordSuccess();
      } catch (err: any) {
        this.recordFailure('eliminando por patrón', err);
      }
    } else if (this.ioRedisClient && !this.isCircuitOpen()) {
      try {
        const stream = this.ioRedisClient.scanStream({ match: pattern });
        stream.on('data', (keys: string[]) => {
          if (keys.length) {
            const pipeline = this.ioRedisClient!.pipeline();
            keys.forEach((key) => pipeline.del(key));
            pipeline.exec();
          }
        });
        this.recordSuccess();
      } catch (err: any) {
        this.recordFailure('eliminando por patrón', err);
      }
    }
  }
}
