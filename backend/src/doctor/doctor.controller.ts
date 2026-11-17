import {
  Controller,
  Get,
  Patch,
  Post,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Request } from 'express';
import { DoctorService } from './doctor.service';
import {
  UpdateDoctorCitaDto,
  CreateDoctorHorarioDto,
  CreateDoctorBloqueoDto,
  UpdateDoctorPerfilDto,
} from './doctor.dto';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { GetUser } from '../common/decorators/get-user.decorator';
import { getClientIp } from '../common/utils/ip.util';
import { EstadoCita } from '@prisma/client';

@ApiTags('Portal Doctor')
@ApiBearerAuth()
@UseGuards(AuthGuard, RolesGuard)
@Roles('DOCTOR')
@Controller('doctor')
export class DoctorController {
  constructor(private readonly doctorService: DoctorService) {}

  @Get('agenda')
  @ApiOperation({ summary: 'Consultar la agenda de citas del doctor autenticado' })
  async getAgenda(
    @GetUser('id') usuarioId: string,
    @Query('fecha') fecha?: string,
    @Query('estado') estado?: EstadoCita,
  ) {
    return this.doctorService.getAgenda(usuarioId, { fecha, estado });
  }

  @Patch('citas/:id')
  @ApiOperation({ summary: 'Actualizar estado de cita o agregar comentario médico' })
  async updateCita(
    @GetUser('id') usuarioId: string,
    @Param('id') id: string,
    @Body() dto: UpdateDoctorCitaDto,
    @Req() req: Request,
  ) {
    const ip = getClientIp(req);
    return this.doctorService.updateCita(usuarioId, id, dto, ip);
  }

  @Get('horarios')
  @ApiOperation({ summary: 'Obtener configuración de horarios semanales del doctor' })
  async getHorarios(@GetUser('id') usuarioId: string) {
    return this.doctorService.getHorarios(usuarioId);
  }

  @Post('horarios')
  @ApiOperation({ summary: 'Agregar un nuevo bloque de horario semanal' })
  async createHorario(
    @GetUser('id') usuarioId: string,
    @Body() dto: CreateDoctorHorarioDto,
  ) {
    return this.doctorService.createHorario(usuarioId, dto);
  }

  @Delete('horarios/:id')
  @ApiOperation({ summary: 'Eliminar un bloque de horario semanal' })
  async deleteHorario(
    @GetUser('id') usuarioId: string,
    @Param('id') id: string,
  ) {
    return this.doctorService.deleteHorario(usuarioId, id);
  }

  @Get('bloqueos')
  @ApiOperation({ summary: 'Listar días bloqueados (no laborables / vacaciones)' })
  async getBloqueos(@GetUser('id') usuarioId: string) {
    return this.doctorService.getBloqueos(usuarioId);
  }

  @Post('bloqueos')
  @ApiOperation({ summary: 'Bloquear un día completo para que no se puedan agendar citas' })
  async createBloqueo(
    @GetUser('id') usuarioId: string,
    @Body() dto: CreateDoctorBloqueoDto,
  ) {
    return this.doctorService.createBloqueo(usuarioId, dto);
  }

  @Delete('bloqueos/:id')
  @ApiOperation({ summary: 'Desbloquear un día previamente bloqueado' })
  async deleteBloqueo(
    @GetUser('id') usuarioId: string,
    @Param('id') id: string,
  ) {
    return this.doctorService.deleteBloqueo(usuarioId, id);
  }

  @Get('comentarios')
  @ApiOperation({ summary: 'Ver comentarios y sugerencias anónimas de pacientes sobre trato médico' })
  async getComentariosAnonimos(@GetUser('id') usuarioId: string) {
    return this.doctorService.getComentariosAnonimos(usuarioId);
  }

  @Get('perfil')
  @ApiOperation({ summary: 'Obtener información del perfil profesional del doctor' })
  async getPerfil(@GetUser('id') usuarioId: string) {
    return this.doctorService.getPerfil(usuarioId);
  }

  @Patch('perfil')
  @ApiOperation({ summary: 'Actualizar biografía o avatar del doctor' })
  async updatePerfil(
    @GetUser('id') usuarioId: string,
    @Body() dto: UpdateDoctorPerfilDto,
  ) {
    return this.doctorService.updatePerfil(usuarioId, dto);
  }
}
