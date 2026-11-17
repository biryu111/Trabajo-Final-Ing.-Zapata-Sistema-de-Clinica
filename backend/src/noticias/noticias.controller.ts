import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Request } from 'express';
import { NoticiasService } from './noticias.service';
import { CreateNoticiaDto, UpdateNoticiaDto } from './noticias.dto';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RequireMfaGuard } from '../common/guards/require-mfa.guard';
import { GetUser } from '../common/decorators/get-user.decorator';
import { getClientIp } from '../common/utils/ip.util';

@ApiTags('Noticias')
@Controller()
export class NoticiasController {
  constructor(private readonly noticiasService: NoticiasService) {}

  @Get('noticias/activas')
  @ApiOperation({ summary: 'Obtener noticias, promociones y novedades vigentes (Público con caché 5 min)' })
  async getActivas() {
    return this.noticiasService.getActivas();
  }

  // --- Endpoints Administrativos ---

  @Get('admin/noticias')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard, RequireMfaGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Listar todas las noticias para administración' })
  async getAllAdmin() {
    return this.noticiasService.getAllAdmin();
  }

  @Post('admin/noticias')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard, RequireMfaGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Crear una nueva noticia o promoción' })
  async create(
    @Body() dto: CreateNoticiaDto,
    @GetUser('id') adminId: string,
    @Req() req: Request,
  ) {
    const ip = getClientIp(req);
    return this.noticiasService.create(dto, adminId, ip);
  }

  @Put('admin/noticias/:id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard, RequireMfaGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Actualizar una noticia existente' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateNoticiaDto,
    @GetUser('id') adminId: string,
    @Req() req: Request,
  ) {
    const ip = getClientIp(req);
    return this.noticiasService.update(id, dto, adminId, ip);
  }

  @Delete('admin/noticias/:id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard, RequireMfaGuard)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Eliminar una noticia (borrado lógico reversible)' })
  async delete(
    @Param('id') id: string,
    @GetUser('id') adminId: string,
    @Req() req: Request,
  ) {
    const ip = getClientIp(req);
    return this.noticiasService.delete(id, adminId, ip);
  }
}
