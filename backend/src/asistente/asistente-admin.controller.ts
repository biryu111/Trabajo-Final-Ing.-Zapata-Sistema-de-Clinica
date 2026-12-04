import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { RequireMfaGuard } from '../common/guards/require-mfa.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { GetUser } from '../common/decorators/get-user.decorator';
import { getClientIp } from '../common/utils/ip.util';
import { AsistenteService } from './asistente.service';
import {
  ActualizarAjustesAsistenteDto,
  ActualizarAsistenteUsuarioDto,
} from './asistente.dto';

@ApiTags('Admin - Asistente IA')
@ApiBearerAuth()
@UseGuards(AuthGuard, RolesGuard, RequireMfaGuard)
@Roles('ADMIN')
@Controller('admin')
export class AsistenteAdminController {
  constructor(private readonly asistenteService: AsistenteService) {}

  @Patch('usuarios/:id/asistente')
  @ApiOperation({ summary: 'Habilitar/deshabilitar acceso VIP al asistente IA, cupo diario y vencimiento' })
  async actualizarUsuarioAsistente(
    @GetUser('id') adminId: string,
    @Param('id') targetUserId: string,
    @Body() dto: ActualizarAsistenteUsuarioDto,
    @Req() req: Request,
  ) {
    return this.asistenteService.actualizarAccesoUsuario(
      adminId,
      targetUserId,
      dto,
      getClientIp(req),
    );
  }

  @Get('asistente/uso')
  @ApiOperation({ summary: 'Obtener uso diario de IA (mensajes y tokens por usuario y totales)' })
  async getUsoAsistente() {
    return this.asistenteService.getUsoAdmin();
  }

  @Get('ajustes/asistente')
  @ApiOperation({ summary: 'Obtener configuración global del asistente IA' })
  async getAjustesAsistente() {
    return this.asistenteService.getAjustesAsistente();
  }

  @Patch('ajustes/asistente')
  @ApiOperation({ summary: 'Actualizar interruptor general y tope global diario del asistente IA' })
  async actualizarAjustesAsistente(
    @GetUser('id') adminId: string,
    @Body() dto: ActualizarAjustesAsistenteDto,
    @Req() req: Request,
  ) {
    return this.asistenteService.actualizarAjustesAdmin(
      adminId,
      dto,
      getClientIp(req),
    );
  }
}
