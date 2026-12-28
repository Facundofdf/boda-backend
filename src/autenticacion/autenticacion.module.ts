import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { AutenticacionController } from './autenticacion.controller.js';
import { AutenticacionService } from './autenticacion.service.js';
import { UsuariosModule } from '../usuarios/usuarios.module.js';
import { BodasModule } from '../bodas/bodas.module.js';

@Module({
    imports: [
        UsuariosModule,
        BodasModule,
        JwtModule.registerAsync({ //Configuramos la herramienta para crear y verificar tokens
            global: true, //Disponible para todos los modulos
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({ //Lee JWT_SECRET y JWT_EXPIRES_IN del .env a travez de configService
                secret: config.getOrThrow('JWT_SECRET'),
                signOptions: {expiresIn: config.getOrThrow('JWT_EXPIRES_IN')},
            }),
        }),
    ],
    controllers: [AutenticacionController],
    providers: [AutenticacionService],
})
export class AutenticacionModule {}