import { Module } from '@nestjs/common';
import { SugerenciasService } from './sugerencias.service';
import { SugerenciasController } from './sugerencias.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { RedisModule } from '../redis/redis.module';
import { AuditModule } from '../audit/audit.module';
import { CambiosTemporalesModule } from '../cambios-temporales/cambios-temporales.module';

@Module({
  imports: [PrismaModule, RedisModule, AuditModule, CambiosTemporalesModule],
  controllers: [SugerenciasController],
  providers: [SugerenciasService],
  exports: [SugerenciasService],
})
export class SugerenciasModule {}
