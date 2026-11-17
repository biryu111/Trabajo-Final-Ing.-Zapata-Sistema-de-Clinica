import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Request } from 'express';
import { SugerenciasService } from './sugerencias.service';
import { CreateSugerenciaDto } from './sugerencias.dto';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { GetUser } from '../common/decorators/get-user.decorator';
import { getClientIp } from '../common/utils/ip.util';
import { CategoriaSugerencia } from '@prisma/client';

@ApiTags('Sugerencias')
@ApiBearerAuth()
@UseGuards(AuthGuard, RolesGuard)
@Controller('sugerencias')
export class SugerenciasController {
  constructor(private readonly sugerenciasService: SugerenciasService) {}

  @Post()
  @Roles('CLIENTE')
  @ApiOperation({ summary: 'Enviar una sugerencia o queja constructiva (Rol CLIENTE)' })
  async create(
    @GetUser('id') usuarioId: string,
    @Body() dto: CreateSugerenciaDto,
    @Req() req: Request,
  ) {
    const ip = getClientIp(req);
    return this.sugerenciasService.create(usuarioId, dto, ip);
  }

  @Get('mias')
  @Roles('CLIENTE')
  @ApiOperation({ summary: 'Ver mis sugerencias enviadas' })
  async getMisSugerencias(@GetUser('id') usuarioId: string) {
    return this.sugerenciasService.getMisSugerencias(usuarioId);
  }

  @Get('admin')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Listar todas las sugerencias recibidas (Rol ADMIN)' })
  async getAllAdmin(
    @Query('categoria') categoria?: CategoriaSugerencia,
    @Query('doctorId') doctorId?: string,
  ) {
    return this.sugerenciasService.getAllAdmin({ categoria, doctorId });
  }

  @Delete('admin/:id')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Eliminar una sugerencia (borrado lógico reversible)' })
  async eliminar(
    @Param('id') id: string,
    @GetUser('id') adminId: string,
    @Req() req: Request,
  ) {
    const ip = getClientIp(req);
    return this.sugerenciasService.eliminar(id, adminId, ip);
  }
}
