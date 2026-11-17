import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';
import { RedisModule } from '../redis/redis.module';
import { AuditModule } from '../audit/audit.module';
import { CambiosTemporalesModule } from '../cambios-temporales/cambios-temporales.module';

@Module({
  imports: [
    AuthModule,
    PrismaModule,
    RedisModule,
    AuditModule,
    CambiosTemporalesModule,
  ],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
