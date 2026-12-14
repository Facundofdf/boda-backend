import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Confirmacion, ConfirmacionSchema } from './entities/confirmacion.entity.js';
import { ConfirmacionesService } from './confirmaciones.service.js';
import { ConfirmacionesController } from './confirmaciones.controller.js';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Confirmacion.name, schema: ConfirmacionSchema }
        ]),
    ],
    controllers: [ConfirmacionesController],
    providers: [ConfirmacionesService],
    exports: [ConfirmacionesService],
})
export class ConfirmacionesModule {}