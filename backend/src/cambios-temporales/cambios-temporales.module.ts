import { Module, Global } from '@nestjs/common';
import { CambiosTemporalesService } from './cambios-temporales.service';
import { PrismaModule } from '../prisma/prisma.module';
import { RedisModule } from '../redis/redis.module';
import { AuditModule } from '../audit/audit.module';

@Global()
@Module({
  imports: [PrismaModule, RedisModule, AuditModule],
  providers: [CambiosTemporalesService],
  exports: [CambiosTemporalesService],
})
export class CambiosTemporalesModule {}
