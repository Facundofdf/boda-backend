import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BodasModule } from '../bodas/bodas.module.js';
import { CancionesController } from './canciones.controller.js';
import { CancionesService } from './canciones.service.js';
import { Cancion, CancionSchema } from './entities/cancion.entity.js';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Cancion.name, schema: CancionSchema }
        ]),
        // Para usar BodasService (buscar la boda por el slug)
        BodasModule,
    ],
    controllers: [CancionesController],
    providers: [CancionesService],
    exports: [CancionesService],
})
export class CancionesModule {}