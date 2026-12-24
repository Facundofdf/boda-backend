import { Module } from '@nestjs/common';
import { CancionesModule } from '../canciones/canciones.module.js';
import { ConfirmacionesModule } from '../confirmaciones/confirmaciones.module.js';
import { AdminController } from './admin.controller.js';
import { AdminService } from './admin.service.js';

@Module({
    imports: [ ConfirmacionesModule, CancionesModule ],
    controllers: [ AdminController ],
    providers: [ AdminService ],
})
export class AdminModule {}