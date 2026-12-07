import {
  IsEnum,
  IsString,
  IsOptional,
  IsBoolean,
  IsUUID,
  MinLength,
  IsArray,
  ArrayMinSize,
  ArrayMaxSize,
  ArrayUnique,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Rol } from '@prisma/client';

export class CambiarRolDto {
  @ApiProperty({ enum: Rol, example: 'ADMIN' })
  @IsEnum(Rol, { message: 'El rol especificado es inválido' })
  rol: Rol;

  @ApiProperty({
    description: 'Contraseña del administrador para confirmar elevación a rol ADMIN',
    required: false,
  })
  @IsOptional()
  @IsString()
  confirmPassword?: string;
}

export class VincularDoctorDto {
  @ApiProperty({ description: 'ID del usuario a vincular como doctor' })
  @IsUUID('4', { message: 'El usuarioId debe ser un UUID válido' })
  usuarioId: string;
}

export class MantenimientoDto {
  @ApiProperty({ description: 'Activar o desactivar modo mantenimiento', example: true })
  @IsBoolean()
  activo: boolean;

  @ApiProperty({ description: 'Mensaje informativo para los usuarios', required: false })
  @IsOptional()
  @IsString()
  mensaje?: string;
}

export class FinalizarBorradosDto {
  @ApiProperty({
    description: 'IDs de cambios USUARIO_ELIMINADO que se consolidarán sin esperar la ventana de reversión',
    type: [String],
    maxItems: 100,
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'Selecciona al menos un borrado de usuario.' })
  @ArrayMaxSize(100, { message: 'No se pueden consolidar más de 100 cambios a la vez.' })
  @ArrayUnique({ message: 'La selección contiene cambios duplicados.' })
  @IsUUID('4', { each: true, message: 'Cada cambio seleccionado debe tener un ID válido.' })
  ids: string[];
}
