import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Cancion, CancionSchema } from './entities/cancion.entity.js';
import { CancionesController } from './canciones.controller.js';
import { CancionesService } from './canciones.service.js';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Cancion.name, schema: CancionSchema }
        ]),
    ],
    controllers: [CancionesController],
    providers: [CancionesService],
    exports: [CancionesService],
})
export class CancionesModule {}