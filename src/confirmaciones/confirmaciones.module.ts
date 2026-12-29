import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BodasModule } from '../bodas/bodas.module.js';
import { ConfirmacionesController } from './confirmaciones.controller.js';
import { ConfirmacionesService } from './confirmaciones.service.js';
import { Confirmacion, ConfirmacionSchema } from './entities/confirmacion.entity.js';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Confirmacion.name, schema: ConfirmacionSchema }
        ]),
        // Para usar BodasService (buscar la boda por el slug)
        BodasModule,
    ],
    controllers: [ConfirmacionesController],
    providers: [ConfirmacionesService],
    exports: [ConfirmacionesService],
})
export class ConfirmacionesModule {}