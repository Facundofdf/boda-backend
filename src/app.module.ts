import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller.js';
import { CancionesModule } from './canciones/canciones.module.js';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { LimiteSolicitudesGuard } from './common/guards/limite-solicitudes.guard.js';
import { LIMITE_GENERAL } from './common/limites.js';
import { ConfirmacionesModule } from './confirmaciones/confirmaciones.module.js';
import { AutenticacionModule } from './autenticacion/autenticacion.module.js';
import { AdminModule } from './admin/admin.module.js';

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
    ThrottlerModule.forRoot([LIMITE_GENERAL]),
    CancionesModule, 
    ConfirmacionesModule,
    AutenticacionModule,
    AdminModule,
  ],
  controllers: [AppController],
  providers: [{ provide: APP_GUARD, useClass: LimiteSolicitudesGuard }],
})
export class AppModule {}