import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreatePagoDto {
  @ApiProperty({ example: 'UUID_CITA', description: 'ID de la cita a pagar' })
  @IsString()
  @IsNotEmpty()
  citaId: string;
}
