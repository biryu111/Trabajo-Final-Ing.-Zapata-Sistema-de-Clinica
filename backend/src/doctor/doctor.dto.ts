import {
  IsEnum,
  IsString,
  IsOptional,
  IsInt,
  Min,
  Max,
  Matches,
  IsDateString,
  MaxLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { EstadoCita } from '@prisma/client';

export class UpdateDoctorCitaDto {
  @ApiProperty({ enum: EstadoCita, required: false })
  @IsOptional()
  @IsEnum(EstadoCita, { message: 'Estado de cita inválido' })
  estado?: EstadoCita;

  @ApiProperty({ description: 'Comentario médico para el paciente', required: false, maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'El comentario no puede exceder los 500 caracteres' })
  comentarioDoctor?: string;
}

export class CreateDoctorHorarioDto {
  @ApiProperty({ description: 'Día de la semana (1=Lunes .. 7=Domingo)', example: 1 })
  @IsInt()
  @Min(1)
  @Max(7)
  diaSemana: number;

  @ApiProperty({ description: 'Hora de inicio HH:mm', example: '08:00' })
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'Formato de hora inicio inválido (HH:mm)' })
  horaInicio: string;

  @ApiProperty({ description: 'Hora de fin HH:mm', example: '14:00' })
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'Formato de hora fin inválido (HH:mm)' })
  horaFin: string;
}

export class CreateDoctorBloqueoDto {
  @ApiProperty({ description: 'Fecha a bloquear YYYY-MM-DD', example: '2026-12-25' })
  @IsDateString({}, { message: 'Fecha inválida. Use formato YYYY-MM-DD' })
  fecha: string;

  @ApiProperty({ description: 'Motivo del bloqueo (vacaciones, capacitación, etc.)', required: false })
  @IsOptional()
  @IsString()
  motivo?: string;
}

export class UpdateDoctorPerfilDto {
  @ApiProperty({ description: 'Biografía del doctor', required: false })
  @IsOptional()
  @IsString()
  biografia?: string;

  @ApiProperty({ description: 'Clave del avatar ilustrado', required: false })
  @IsOptional()
  @IsString()
  avatarKey?: string;

  @ApiProperty({ description: 'URL de avatar externo https://', required: false })
  @IsOptional()
  @IsString()
  avatarUrl?: string;
}
