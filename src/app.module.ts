import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller.js';
import { CancionesModule } from './canciones/canciones.module.js';
import { APP_GUARD } from '@nestjs/core';
import { LimiteSolicitudesGuard } from './common/guards/limite-solicitudes.guard.js';
import { ConfirmacionesModule } from './confirmaciones/confirmaciones.module.js';
import { AutenticacionModule } from './autenticacion/autenticacion.module.js';
import { AdminModule } from './admin/admin.module.js';
import { BodasModule } from './bodas/bodas.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.getOrThrow<string>('MONGO_URI'),
        serverSelectionTimeoutMS: 5000,
      }),
    }),
    CancionesModule, 
    ConfirmacionesModule,
    AutenticacionModule,
    AdminModule,
    BodasModule,
  ],
  controllers: [AppController],
  providers: [{ provide: APP_GUARD, useClass: LimiteSolicitudesGuard }],
})
export class AppModule {}