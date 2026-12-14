import bcrypt from 'bcryptjs';
import { HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ErrorApi } from '../common/errores/error-api.js';
import { LoginDto } from './dto/login.dto.js';

export interface AdminToken {
    sub: string;
    iat?: number;
    exp?: number;
}

@Injectable()
export class AutenticacionService {
    constructor(
        private readonly jwtService: JwtService,
        private readonly config: ConfigService,
    ) { }

    async login(loginDto: LoginDto) {
        const usuarioAdmin = this.config.getOrThrow<string>('ADMIN_USUARIO');
        const hashAdmin = this.config.getOrThrow<string>('ADMIN_PASSWORD_HASH');
        
        const usuarioValido = loginDto.usuario === usuarioAdmin;
        
        const passwordValida = await bcrypt.compare(loginDto.password, hashAdmin);

        if (!usuarioValido || !passwordValida) {
            throw new ErrorApi(HttpStatus.UNAUTHORIZED, 'CREDENCIALES_INVALIDAS', 'Usuario o contraseña incorrectos.');
        }

        const { token, vence } = await this.generarToken(usuarioAdmin);
        return { token, usuario: usuarioAdmin, vence };
    }

    async autorizar(adminToken: AdminToken){
        return { usuario: adminToken.sub, vence: new Date(adminToken.exp! * 1000).toISOString() };
    }

    private async generarToken(usuario: string) {
        const token = await this.jwtService.signAsync({ sub: usuario });
        const { exp } = this.jwtService.decode<{ exp: number }>(token);
        return { token, vence: new Date(exp * 1000).toISOString() };
    }
}