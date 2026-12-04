import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class TurnoHistorialDto {
  @ApiProperty({ enum: ['user', 'assistant'] })
  @IsString()
  @IsIn(['user', 'assistant'], { message: 'El rol del historial debe ser user o assistant' })
  role: 'user' | 'assistant';

  @ApiProperty({ maxLength: 500 })
  @IsString()
  @IsNotEmpty({ message: 'El contenido del turno no puede estar vacío' })
  @MaxLength(500, { message: 'Cada turno del historial puede tener como máximo 500 caracteres' })
  content: string;
}

export class EnviarMensajeDto {
  @ApiProperty({ maxLength: 500, example: '¿Qué especialidades tienen?' })
  @IsString()
  @IsNotEmpty({ message: 'El mensaje no puede estar vacío' })
  @MaxLength(500, { message: 'El mensaje puede tener como máximo 500 caracteres' })
  mensaje: string;

  @ApiPropertyOptional({ type: [TurnoHistorialDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TurnoHistorialDto)
  historial?: TurnoHistorialDto[];
}

export class ActualizarAsistenteUsuarioDto {
  @ApiProperty({ example: true })
  @IsBoolean()
  activo: boolean;

  @ApiPropertyOptional({ minimum: 1, maximum: 100, default: 20 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  cupoDiario?: number;

  @ApiPropertyOptional({ nullable: true, example: '2026-12-31T23:59:59.000Z' })
  @IsOptional()
  venceEn?: string | null;
}

export class ActualizarAjustesAsistenteDto {
  @ApiProperty({ example: true })
  @IsBoolean()
  activo: boolean;

  @ApiProperty({ minimum: 1, maximum: 100000, example: 200 })
  @IsInt()
  @Min(1)
  @Max(100000)
  topeGlobalDiario: number;
}
