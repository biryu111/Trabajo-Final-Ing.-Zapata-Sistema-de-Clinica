import {
  IsEnum,
  IsString,
  MinLength,
  MaxLength,
  IsOptional,
  IsUUID,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { CategoriaSugerencia } from '@prisma/client';

export class CreateSugerenciaDto {
  @ApiProperty({ enum: CategoriaSugerencia, example: 'PAGINA' })
  @IsEnum(CategoriaSugerencia, { message: 'Categoría de sugerencia inválida' })
  categoria: CategoriaSugerencia;

  @ApiProperty({ description: 'ID del doctor (obligatorio si la categoría es TRATO_MEDICO)', required: false })
  @IsOptional()
  @IsUUID('4', { message: 'El doctorId debe ser un UUID válido' })
  doctorId?: string;

  @ApiProperty({ description: 'Mensaje de sugerencia o reclamo constructivo', minLength: 10, maxLength: 1000 })
  @IsString()
  @MinLength(10, { message: 'La sugerencia debe contener al menos 10 caracteres' })
  @MaxLength(1000, { message: 'La sugerencia no puede exceder los 1000 caracteres' })
  mensaje: string;
}
