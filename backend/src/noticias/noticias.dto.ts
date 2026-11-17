import {
  IsEnum,
  IsString,
  IsOptional,
  IsBoolean,
  IsInt,
  IsUrl,
  IsDateString,
  MinLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TipoNoticia } from '@prisma/client';

export class CreateNoticiaDto {
  @ApiProperty({ description: 'Título de la noticia o promoción' })
  @IsString()
  @MinLength(3, { message: 'El título debe tener al menos 3 caracteres' })
  titulo: string;

  @ApiProperty({ description: 'Subtítulo o descripción breve', required: false })
  @IsOptional()
  @IsString()
  subtitulo?: string;

  @ApiProperty({ description: 'URL de la imagen (debe ser https o ruta local)' })
  @IsString()
  imagenUrl: string;

  @ApiProperty({ enum: TipoNoticia, example: 'PROMO' })
  @IsEnum(TipoNoticia, { message: 'Tipo de noticia inválido' })
  tipo: TipoNoticia;

  @ApiProperty({ description: 'Texto del botón de llamado a la acción', required: false })
  @IsOptional()
  @IsString()
  ctaTexto?: string;

  @ApiProperty({ description: 'Enlace del botón de llamado a la acción', required: false })
  @IsOptional()
  @IsString()
  ctaEnlace?: string;

  @ApiProperty({ description: 'Si la noticia está activa y visible', default: true })
  @IsOptional()
  @IsBoolean()
  activa?: boolean;

  @ApiProperty({ description: 'Orden de aparición en el carrusel', default: 0 })
  @IsOptional()
  @IsInt()
  orden?: number;

  @ApiProperty({ description: 'Fecha de inicio de vigencia', required: false })
  @IsOptional()
  @IsDateString()
  visibleDesde?: string;

  @ApiProperty({ description: 'Fecha de fin de vigencia', required: false })
  @IsOptional()
  @IsDateString()
  visibleHasta?: string;

  @ApiProperty({ description: 'Enviar notificación push/campana a todos los pacientes', default: false })
  @IsOptional()
  @IsBoolean()
  notificarPacientes?: boolean;
}

export class UpdateNoticiaDto extends CreateNoticiaDto {}
