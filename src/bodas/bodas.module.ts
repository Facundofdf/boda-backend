import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BodasGestionController } from './bodas-gestion.controller.js';
import { BodasPublicoController } from './bodas-publico.controller.js';
import { BodasSuperadminController } from './bodas-superadmin.controller.js';
import { BodasService } from './bodas.service.js';
import { Boda, BodaSchema } from './entities/boda.entity.js';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Boda.name, schema: BodaSchema },
        ]),
    ],
    controllers: [ BodasGestionController, BodasPublicoController, BodasSuperadminController ],
    providers: [ BodasService ],
    exports: [ BodasService ],
})
export class BodasModule {}