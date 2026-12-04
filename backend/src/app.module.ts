import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { PrismaModule } from './prisma/prisma.module';
import { RedisModule } from './redis/redis.module';
import { AuditModule } from './audit/audit.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { DoctorsModule } from './doctors/doctors.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { AdminModule } from './admin/admin.module';
import { NotificationsModule } from './notifications/notifications.module';
import { CambiosTemporalesModule } from './cambios-temporales/cambios-temporales.module';
import { SugerenciasModule } from './sugerencias/sugerencias.module';
import { NoticiasModule } from './noticias/noticias.module';
import { DoctorPortalModule } from './doctor/doctor.module';
import { PagosModule } from './pagos/pagos.module';
import { EmailModule } from './email/email.module';
import { AsistenteModule } from './asistente/asistente.module';
import { MaintenanceGuard } from './common/guards/maintenance.guard';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 1 minuto
        limit: 100, // 100 peticiones por minuto por IP para permitir navegación fluida y tests
      },
    ]),
    PrismaModule,
    RedisModule,
    AuditModule,
    AuthModule,
    UsersModule,
    DoctorsModule,
    AppointmentsModule,
    AdminModule,
    NotificationsModule,
    CambiosTemporalesModule,
    SugerenciasModule,
    NoticiasModule,
    DoctorPortalModule,
    PagosModule,
    EmailModule,
    AsistenteModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: MaintenanceGuard,
    },
  ],
})
export class AppModule {}
