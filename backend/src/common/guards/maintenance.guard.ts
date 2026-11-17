import {
  CanActivate,
  ExecutionContext,
  Injectable,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';

@Injectable()
export class MaintenanceGuard implements CanActivate {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly jwtService: JwtService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const path = req.path || req.url || '';

    // Rutas exentas de modo mantenimiento
    if (
      path.startsWith('/health') ||
      path.startsWith('/api/health') ||
      path.startsWith('/estado') ||
      path.startsWith('/api/estado') ||
      path.startsWith('/auth') ||
      path.startsWith('/api/auth')
    ) {
      return true;
    }

    // Consultar estado de mantenimiento (Caché Redis -> DB)
    let config: { activo: boolean; mensaje?: string } | null = null;
    const cached = await this.redis.get('config:mantenimiento');
    if (cached) {
      try {
        config = JSON.parse(cached);
      } catch {
        config = null;
      }
    }

    if (!config && this.prisma?.configuracion) {
      const dbConfig = await this.prisma.configuracion.findUnique({
        where: { clave: 'mantenimiento' },
      });
      if (dbConfig && typeof dbConfig.valor === 'object') {
        config = dbConfig.valor as any;
        await this.redis.set('config:mantenimiento', JSON.stringify(config), 300);
      }
    }

    if (!config || !config.activo) {
      return true;
    }

    // Si está activo, solo los usuarios con rol ADMIN autenticados pueden continuar
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      try {
        const payload = await this.jwtService.verifyAsync(token, {
          secret: process.env.JWT_SECRET || 'super-secret-jwt-key-clinica-2026',
        });
        if (payload.rol === 'ADMIN') {
          return true;
        }
      } catch {
        // Token inválido, continuar a bloqueo 503
      }
    }

    throw new HttpException(
      {
        statusCode: HttpStatus.SERVICE_UNAVAILABLE,
        error: {
          code: 'MANTENIMIENTO',
          message:
            config.mensaje ||
            'El sistema se encuentra en mantenimiento programado. Por favor, vuelva a intentarlo más tarde.',
        },
      },
      HttpStatus.SERVICE_UNAVAILABLE,
    );
  }
}
