import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller.js';
import { AutenticacionModule } from './autenticacion/autenticacion.module.js';
import { BodasModule } from './bodas/bodas.module.js';
import { CancionesModule } from './canciones/canciones.module.js';
import { LimiteSolicitudesGuard } from './common/guards/limite-solicitudes.guard.js';
import { ConfirmacionesModule } from './confirmaciones/confirmaciones.module.js';
import { GestionModule } from './gestion/gestion.module.js';

/**
 * Arma la configuración de la conexión a Mongo.
 * Nest la llama al arrancar y le pasa el ConfigService (por eso está en "inject").
 */
function configurarMongo(config: ConfigService) {
  return {
    // getOrThrow: si falta MONGO_URI en el .env, corta el arranque con un error claro
    uri: config.getOrThrow<string>('MONGO_URI'),
    // Si no conecta en 5 segundos, falla con el motivo real (en lugar de quedarse esperando)
    serverSelectionTimeoutMS: 5000,
  };
}

@Module({
  imports: [
    // Carga el .env y deja ConfigService disponible en toda la app
    ConfigModule.forRoot({ isGlobal: true }),

    // Conexión a Atlas. forRootAsync espera a que ConfigModule esté listo
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: configurarMongo,
    }),

    CancionesModule,
    ConfirmacionesModule,
    AutenticacionModule,
    GestionModule,
    BodasModule,
  ],
  controllers: [AppController],
  providers: [
    // Aplica el límite de envíos a TODAS las rutas
    { provide: APP_GUARD, useClass: LimiteSolicitudesGuard },
  ],
})
export class AppModule {}