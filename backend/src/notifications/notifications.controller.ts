import {
  Controller,
  Get,
  Patch,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { AuthGuard } from '../common/guards/auth.guard';
import { GetUser } from '../common/decorators/get-user.decorator';

@ApiTags('Notificaciones')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('notificaciones')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener listado paginado de notificaciones del usuario autenticado' })
  async getMisNotificaciones(
    @GetUser('id') usuarioId: string,
    @Query('pagina') pagina?: number,
    @Query('limite') limite?: number,
    @Query('soloNoLeidas') soloNoLeidas?: string,
  ) {
    return this.notificationsService.getMisNotificaciones(usuarioId, {
      pagina: pagina ? Number(pagina) : undefined,
      limite: limite ? Number(limite) : undefined,
      soloNoLeidas: soloNoLeidas === 'true',
    });
  }

  @Get('contador')
  @ApiOperation({ summary: 'Obtener contador de notificaciones no leídas' })
  async getContadorNoLeidas(@GetUser('id') usuarioId: string) {
    return this.notificationsService.getContadorNoLeidas(usuarioId);
  }

  @Patch(':id/leida')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Marcar una notificación individual como leída' })
  async marcarLeida(@GetUser('id') usuarioId: string, @Param('id') id: string) {
    return this.notificationsService.marcarLeida(usuarioId, id);
  }

  @Patch('leidas')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Marcar todas las notificaciones del usuario como leídas' })
  async marcarTodasLeidas(@GetUser('id') usuarioId: string) {
    return this.notificationsService.marcarTodasLeidas(usuarioId);
  }
}
