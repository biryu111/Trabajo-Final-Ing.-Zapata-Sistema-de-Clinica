import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AsistenteService } from './asistente.service';
import { AsistenteController } from './asistente.controller';
import { AsistenteAdminController } from './asistente-admin.controller';
import { AsistentePromptService } from './asistente-prompt.service';
import { PROVEEDOR_IA_TOKEN } from './proveedor-ia.interface';
import { crearProveedorIA } from './proveedor-ia.factory';

@Module({
  controllers: [AsistenteController, AsistenteAdminController],
  providers: [
    AsistenteService,
    AsistentePromptService,
    {
      provide: PROVEEDOR_IA_TOKEN,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => crearProveedorIA(configService),
    },
  ],
  exports: [AsistenteService, AsistentePromptService],
})
export class AsistenteModule {}
