import {
  Controller,
  Get,
  Patch,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Req,
  DefaultValuePipe,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { Request } from 'express';
import { AdminService } from './admin.service';
import { CambiosTemporalesService } from '../cambios-temporales/cambios-temporales.service';
import {
  CambiarRolDto,
  VincularDoctorDto,
  MantenimientoDto,
  FinalizarBorradosDto,
} from './admin.dto';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { RequireMfaGuard } from '../common/guards/require-mfa.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { GetUser } from '../common/decorators/get-user.decorator';
import { getClientIp } from '../common/utils/ip.util';
import { Rol } from '@prisma/client';

@ApiTags('Admin')
@Controller()
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly cambiosTemporalesService: CambiosTemporalesService,
  ) {}

  // --- Endpoint Público de Estado de Mantenimiento ---
  @Get('estado')
  @ApiOperation({ summary: 'Consultar estado general de la plataforma y mantenimiento (Público)' })
  async getEstado() {
    const config = await this.adminService.getMantenimiento();
    return {
      mantenimiento: config.activo,
      mensaje: config.mensaje,
      timestamp: new Date().toISOString(),
    };
  }

  // --- Endpoints Administrativos (AuthGuard + RolesGuard + RequireMfaGuard) ---

  @Get('admin/metricas')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard, RequireMfaGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Obtener métricas agregadas del sistema (Solo Admin)' })
  async getDashboardMetrics() {
    return this.adminService.getDashboardMetrics();
  }

  @Get('admin/analytics')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard, RequireMfaGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Obtener analítica detallada con gráficos y KPIs (Caché 5 min)' })
  @ApiQuery({ name: 'desde', required: false, example: '2026-01-01' })
  @ApiQuery({ name: 'hasta', required: false, example: '2026-12-31' })
  async getAnalytics(
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
  ) {
    return this.adminService.getAnalytics(desde, hasta);
  }

  @Get('admin/ganancias')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard, RequireMfaGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Obtener panel de ganancias ficticias (Demo) agrupadas por periodo' })
  @ApiQuery({ name: 'agrupar', required: false, example: 'mes', enum: ['dia', 'semana', 'mes', 'anio'] })
  @ApiQuery({ name: 'desde', required: false, example: '2026-01-01' })
  @ApiQuery({ name: 'hasta', required: false, example: '2026-12-31' })
  async getGanancias(
    @Query('agrupar') agrupar?: string,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
  ) {
    return this.adminService.getGanancias(agrupar || 'mes', desde, hasta);
  }

  @Get('admin/usuarios')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard, RequireMfaGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Listar usuarios con filtros avanzados de rol, estado y paginación' })
  @ApiQuery({ name: 'q', required: false })
  @ApiQuery({ name: 'rol', required: false, enum: Rol })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  async getUsuarios(
    @Query('q') query?: string,
    @Query('rol') rol?: Rol,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number = 1,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number = 20,
  ) {
    return this.adminService.getUsuarios(query, rol, page, limit);
  }

  @Patch('admin/usuarios/:id/toggle-activo')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard, RequireMfaGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Activar o desactivar cuenta de usuario (Reversible)' })
  async toggleEstadoUsuario(
    @Param('id') userId: string,
    @GetUser('id') adminId: string,
    @Req() req: Request,
  ) {
    const ip = getClientIp(req);
    return this.adminService.toggleEstadoUsuario(userId, adminId, ip);
  }

  @Patch('admin/usuarios/:id/rol')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard, RequireMfaGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Cambiar rol de usuario (Invariantes protegidas + confirmación de clave)' })
  async cambiarRolUsuario(
    @Param('id') userId: string,
    @Body() dto: CambiarRolDto,
    @GetUser('id') adminId: string,
    @Req() req: Request,
  ) {
    const ip = getClientIp(req);
    return this.adminService.cambiarRolUsuario(userId, dto, adminId, ip);
  }

  @Delete('admin/usuarios/:id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard, RequireMfaGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Eliminar usuario mediante borrado lógico y revocación de tokens' })
  async eliminarUsuario(
    @Param('id') userId: string,
    @GetUser('id') adminId: string,
    @Req() req: Request,
  ) {
    const ip = getClientIp(req);
    return this.adminService.eliminarUsuario(userId, adminId, ip);
  }

  @Patch('admin/usuarios/:id/desbloquear')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard, RequireMfaGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Desbloquear cuenta bloqueada por intentos fallidos o permanente' })
  async desbloquearUsuario(
    @Param('id') userId: string,
    @GetUser('id') adminId: string,
    @Req() req: Request,
  ) {
    const ip = getClientIp(req);
    return this.adminService.desbloquearUsuario(userId, adminId, ip);
  }

  @Post('admin/doctores/:id/vincular-usuario')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard, RequireMfaGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Vincular cuenta de usuario a un doctor existente y asignar rol DOCTOR' })
  async vincularDoctor(
    @Param('id') doctorId: string,
    @Body() dto: VincularDoctorDto,
    @GetUser('id') adminId: string,
    @Req() req: Request,
  ) {
    const ip = getClientIp(req);
    return this.adminService.vincularDoctor(doctorId, dto.usuarioId, adminId, ip);
  }

  @Delete('admin/doctores/:id/vincular-usuario')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard, RequireMfaGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Desvincular usuario de doctor y devolver rol a CLIENTE' })
  async desvincularDoctor(
    @Param('id') doctorId: string,
    @GetUser('id') adminId: string,
    @Req() req: Request,
  ) {
    const ip = getClientIp(req);
    return this.adminService.desvincularDoctor(doctorId, adminId, ip);
  }

  @Get('admin/cambios-temporales')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard, RequireMfaGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Listar cambios reversibles dentro de la ventana de 10 minutos' })
  async getCambiosTemporales() {
    return this.cambiosTemporalesService.getVigentes();
  }

  @Post('admin/cambios-temporales/finalizar')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard, RequireMfaGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Consolidar borrados lógicos de usuarios antes de que expire la ventana de reversión' })
  async finalizarBorradosTemporales(
    @Body() dto: FinalizarBorradosDto,
    @GetUser('id') adminId: string,
    @Req() req: Request,
  ) {
    const ip = getClientIp(req);
    return this.cambiosTemporalesService.finalizarBorradosUsuarios(dto.ids, adminId, ip);
  }

  @Post('admin/cambios-temporales/:id/deshacer')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard, RequireMfaGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Deshacer y revertir un cambio temporal dentro de 10 minutos' })
  async deshacerCambio(
    @Param('id') id: string,
    @GetUser('id') adminId: string,
    @Req() req: Request,
  ) {
    const ip = getClientIp(req);
    return this.cambiosTemporalesService.deshacer(id, adminId, ip);
  }

  @Get('admin/auditoria')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard, RequireMfaGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Consultar registro de auditoría AuditLog con filtros y paginación' })
  async getAuditoria(
    @Query('accion') accion?: string,
    @Query('actorId') actorId?: string,
    @Query('desde') desde?: string,
    @Query('hasta') hasta?: string,
    @Query('pagina') pagina?: number,
    @Query('limite') limite?: number,
  ) {
    return this.adminService.getAuditoria({
      accion,
      actorId,
      desde,
      hasta,
      pagina,
      limite,
    });
  }

  @Get('admin/ajustes/mantenimiento')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard, RequireMfaGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Consultar configuración actual de mantenimiento' })
  async getMantenimiento() {
    return this.adminService.getMantenimiento();
  }

  @Put('admin/ajustes/mantenimiento')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard, RequireMfaGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Activar o desactivar modo de mantenimiento general (Reversible)' })
  async setMantenimiento(
    @Body() dto: MantenimientoDto,
    @GetUser('id') adminId: string,
    @Req() req: Request,
  ) {
    const ip = getClientIp(req);
    return this.adminService.setMantenimiento(dto, adminId, ip);
  }
}
