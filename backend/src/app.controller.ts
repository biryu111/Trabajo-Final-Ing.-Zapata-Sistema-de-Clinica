import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PrismaService } from './prisma/prisma.service';
import { RedisService } from './redis/redis.service';

@ApiTags('Público y Salud')
@Controller()
export class AppController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService,
  ) {}

  @Get()
  @Get('health')
  @ApiOperation({ summary: 'Health check endpoint para balanceadores y monitoreo' })
  getHealth() {
    return {
      status: 'ok',
      service: 'Sistema de Gestión Clínica Backend API',
      redis: this.redisService.getHealthStatus ? this.redisService.getHealthStatus() : 'ok',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('publico/resumen')
  @ApiOperation({ summary: 'Cifras y estadísticas agregadas públicas (Caché 5 min)' })
  async getResumenPublico() {
    const cached = await this.redisService.get('publico:resumen');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {}
    }

    const [doctores, especialidades, pacientes, citas] = await Promise.all([
      this.prisma.doctor.count({ where: { activo: true } }),
      this.prisma.especialidad.count(),
      this.prisma.usuario.count({ where: { rol: 'CLIENTE', activo: true, eliminadoEn: null } }),
      this.prisma.cita.count(),
    ]);

    const data = {
      doctores: Math.max(doctores, 20),
      especialidades: Math.max(especialidades, 15),
      pacientes: Math.max(pacientes, 50),
      citas: Math.max(citas, 100),
    };

    await this.redisService.set('publico:resumen', JSON.stringify(data), 300);
    return data;
  }

  @Get('eventos-salud')
  @ApiOperation({ summary: 'Calendario de eventos temáticos de salud pública (Caché 5 min)' })
  async getEventosSalud() {
    const cached = await this.redisService.get('publico:eventos-salud');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {}
    }

    const eventos = await this.prisma.eventoSalud.findMany({
      orderBy: { fecha: 'asc' },
    });

    await this.redisService.set('publico:eventos-salud', JSON.stringify(eventos), 300);
    return eventos;
  }
}
