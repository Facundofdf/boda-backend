import bcrypt from 'bcryptjs';
import { HttpStatus, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ErrorApi } from '../common/errores/error-api.js';
import type { Rol } from '../usuarios/entities/usuario.entity.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';
import { CambiarPasswordDto } from './dto/cambiar-password.dto.js';
import { LoginDto } from './dto/login.dto.js';
import type { TokenPayload } from './token-payload.js';

/** Lo mínimo de un usuario que se necesita para responder (sin contraseña) */
interface DatosUsuario {
    _id: unknown;
    email: string;
    nombre: string;
    rol: Rol;
    bodaId?: unknown;
    debeCambiarPassword: boolean;
}

@Injectable()
export class AutenticacionService {
    constructor(
        private readonly jwtService: JwtService,
        private readonly usuariosService: UsuariosService,
    ) { }

    async login(loginDto: LoginDto) {
        // Mismo error para "no existe" y "contraseña incorrecta": no se revela cuál de los dos falló
        const credencialesInvalidas = new ErrorApi(
            HttpStatus.UNAUTHORIZED, 'CREDENCIALES_INVALIDAS', 'Email o contraseña incorrectos.',
        );

        const usuario = await this.usuariosService.buscarPorEmailConPassword(loginDto.email);
        if (!usuario) throw credencialesInvalidas;

        const passwordValida = await bcrypt.compare(loginDto.password, usuario.password);
        if (!passwordValida) throw credencialesInvalidas;

        // Desactivado por el superadmin
        if (!usuario.activo) {
            throw new ErrorApi(HttpStatus.FORBIDDEN, 'SIN_PERMISO', 'Tu cuenta está deshabilitada. Contactá al administrador.');
        }

        const { token, vence } = await this.generarToken({
            sub: String(usuario._id),
            rol: usuario.rol,
            bodaId: usuario.bodaId ? String(usuario.bodaId) : undefined,
        });
        return { token, vence, usuario: this.datosPublicos(usuario) };
    }

    // El AuthGuard ya validó el token. Se revisa que el usuario siga existiendo y activo (como en TP2)
    async autorizar(payload: TokenPayload) {
        const usuario = await this.usuariosService.buscarPorId(payload.sub);
        if (!usuario || !usuario.activo) {
            throw new ErrorApi(HttpStatus.UNAUTHORIZED, 'NO_AUTENTICADO', 'Tu sesión ya no es válida. Volvé a iniciar sesión.');
        }
        return { usuario: this.datosPublicos(usuario), vence: new Date(payload.exp! * 1000).toISOString() };
    }

    async cambiarPassword(payload: TokenPayload, dto: CambiarPasswordDto) {
        const usuario = await this.usuariosService.buscarPorIdConPassword(payload.sub);
        if (!usuario) {
            throw new ErrorApi(HttpStatus.UNAUTHORIZED, 'NO_AUTENTICADO', 'Tu sesión ya no es válida. Volvé a iniciar sesión.');
        }

        const actualValida = await bcrypt.compare(dto.passwordActual, usuario.password);
        if (!actualValida) {
            throw new ErrorApi(HttpStatus.UNAUTHORIZED, 'CREDENCIALES_INVALIDAS', 'La contraseña actual no es correcta.');
        }

        await this.usuariosService.cambiarPassword(payload.sub, dto.passwordNueva);
    }

    // Firma el token y devuelve cuándo vence (ISO). Si bodaId es undefined, no se incluye en el token
    private async generarToken(payload: Omit<TokenPayload, 'iat' | 'exp'>) {
        const token = await this.jwtService.signAsync(payload);
        const { exp } = this.jwtService.decode<{ exp: number }>(token);
        return { token, vence: new Date(exp * 1000).toISOString() };
    }

    // Lo que el front necesita saber del usuario (nunca la contraseña)
    private datosPublicos(usuario: DatosUsuario) {
        return {
            id: String(usuario._id),
            email: usuario.email,
            nombre: usuario.nombre,
            rol: usuario.rol,
            bodaId: usuario.bodaId ? String(usuario.bodaId) : undefined,
            debeCambiarPassword: usuario.debeCambiarPassword,
        };
    }
}