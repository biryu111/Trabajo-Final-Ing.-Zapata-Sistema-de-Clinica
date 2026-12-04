import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AuthGuard } from '../common/guards/auth.guard';
import { GetUser } from '../common/decorators/get-user.decorator';
import { AsistenteService } from './asistente.service';
import { EnviarMensajeDto } from './asistente.dto';

@ApiTags('Asistente IA')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('asistente')
export class AsistenteController {
  constructor(private readonly asistenteService: AsistenteService) {}

  @Get('estado')
  @ApiOperation({ summary: 'Consultar estado y cupo disponible del asistente IA para el usuario actual' })
  @ApiResponse({ status: 200, description: 'Estado actual del asistente.' })
  async getEstado(@GetUser('id') userId: string) {
    return this.asistenteService.getEstado(userId);
  }

  @Post('mensaje')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60000 } }) // Máx 10 mensajes por minuto por usuario/IP
  @ApiOperation({ summary: 'Enviar un mensaje al asistente virtual de IA (solo lectura, VIP)' })
  @ApiResponse({ status: 200, description: 'Respuesta generada y mensajes restantes.' })
  @ApiResponse({ status: 403, description: 'Sin acceso al asistente o correo no verificado.' })
  @ApiResponse({ status: 429, description: 'Cupo diario o tope global agotado.' })
  @ApiResponse({ status: 503, description: 'Asistente apagado o proveedor no disponible.' })
  async enviarMensaje(
    @GetUser('id') userId: string,
    @Body() dto: EnviarMensajeDto,
  ) {
    return this.asistenteService.enviarMensaje(userId, dto);
  }
}
