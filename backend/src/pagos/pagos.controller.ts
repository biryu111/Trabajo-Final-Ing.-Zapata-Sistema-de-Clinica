import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { Request } from 'express';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { GetUser } from '../common/decorators/get-user.decorator';
import { getClientIp } from '../common/utils/ip.util';
import { PagosService } from './pagos.service';
import { CreatePagoDto } from './pagos.dto';

@ApiTags('Pagos')
@ApiBearerAuth()
@Controller('pagos')
@UseGuards(AuthGuard, RolesGuard)
export class PagosController {
  constructor(private pagosService: PagosService) {}

  @Post()
  @Roles('CLIENTE')
  async pagar(
    @GetUser('id') userId: string,
    @Body() dto: CreatePagoDto,
    @Req() req: Request,
  ) {
    return this.pagosService.pagar(userId, dto.citaId, getClientIp(req));
  }

  @Get('mios')
  @Roles('CLIENTE')
  async getMisPagos(@GetUser('id') userId: string) {
    return this.pagosService.getMisPagos(userId);
  }

  @Get(':id/comprobante')
  @Roles('CLIENTE')
  async getComprobante(
    @GetUser('id') userId: string,
    @Param('id') id: string,
  ) {
    return this.pagosService.getComprobante(userId, id);
  }
}
