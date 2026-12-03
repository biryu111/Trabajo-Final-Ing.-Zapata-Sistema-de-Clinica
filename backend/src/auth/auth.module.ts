import { Module, Global } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { EmailCodeService } from './email-code.service';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { TurnstileGuard } from '../common/guards/turnstile.guard';
import { RequireMfaGuard } from '../common/guards/require-mfa.guard';

@Global()
@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'super-secret-jwt-key-clinica-2026',
      signOptions: { expiresIn: '15m' },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, EmailCodeService, AuthGuard, RolesGuard, TurnstileGuard, RequireMfaGuard],
  exports: [AuthService, EmailCodeService, JwtModule, AuthGuard, RolesGuard, TurnstileGuard, RequireMfaGuard],
})
export class AuthModule {}
