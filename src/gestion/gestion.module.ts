import { Module } from '@nestjs/common';
import { BodasModule } from '../bodas/bodas.module.js';
import { CancionesModule } from '../canciones/canciones.module.js';
import { ConfirmacionesModule } from '../confirmaciones/confirmaciones.module.js';
import { GestionController } from './gestion.controller.js';
import { GestionService } from './gestion.service.js';

@Module({
    imports: [
        BodasModule,
        ConfirmacionesModule,
        CancionesModule,
    ],
    controllers: [GestionController],
    providers: [GestionService],
})
export class GestionModule {}