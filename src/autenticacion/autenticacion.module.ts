import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import type { JwtModuleOptions } from '@nestjs/jwt';
import { BodasModule } from '../bodas/bodas.module.js';
import { UsuariosModule } from '../usuarios/usuarios.module.js';
import { AutenticacionController } from './autenticacion.controller.js';
import { AutenticacionService } from './autenticacion.service.js';

/**
 * Arma la configuración de los tokens (JWT).
 * Nest la llama al arrancar y le pasa el ConfigService (por eso está en "inject").
 */
function configurarJwt(config: ConfigService): JwtModuleOptions {
    return {
        secret: config.getOrThrow('JWT_SECRET'), // clave para firmar los tokens
        signOptions: {
            expiresIn: config.getOrThrow('JWT_EXPIRES_IN'), // cuánto dura una sesión (ej. "2h")
        },
    };
}

@Module({
    imports: [
        // De acá salen los services de usuarios y de bodas (los dos los exportan)
        UsuariosModule,
        BodasModule,

        // La herramienta para crear y verificar tokens.
        // global: true → disponible en todos los módulos (la usa el AuthGuard)
        JwtModule.registerAsync({
            global: true,
            inject: [ConfigService],
            useFactory: configurarJwt,
        }),
    ],
    controllers: [AutenticacionController],
    providers: [AutenticacionService],
})
export class AutenticacionModule { }