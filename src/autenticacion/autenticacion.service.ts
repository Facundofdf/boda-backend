import { HttpStatus, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { BodasService } from '../bodas/bodas.service.js';
import { EstadoBoda } from '../bodas/entities/boda.entity.js';
import { ErrorApi } from '../common/errores/error-api.js';
import { Rol } from '../usuarios/entities/usuario.entity.js';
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

/** Lo mínimo de una boda que se necesita para revisar si los novios pueden entrar */
interface DatosBoda {
    slug: string;
    estado: EstadoBoda;
}

@Injectable()
export class AutenticacionService {
    constructor(
        private readonly jwtService: JwtService,
        private readonly usuariosService: UsuariosService,
        private readonly bodasService: BodasService,
    ) { }

    async login(loginDto: LoginDto) {
        // Mismo error para "no existe" y "contraseña incorrecta": no se revela cuál de los dos falló
        const credencialesInvalidas = new ErrorApi(
            HttpStatus.UNAUTHORIZED,
            'CREDENCIALES_INVALIDAS',
            'Email o contraseña incorrectos.',
        );

        // 1. ¿Existe el usuario?
        const usuario = await this.usuariosService.buscarPorEmailConPassword(loginDto.email);
        if (usuario === null) {
            throw credencialesInvalidas;
        }

        // 2. ¿La contraseña es correcta?
        const passwordValida = await bcrypt.compare(loginDto.password, usuario.password);
        if (!passwordValida) {
            throw credencialesInvalidas;
        }

        // 3. ¿Está activo? (el superadmin puede desactivarlo)
        if (!usuario.activo) {
            throw new ErrorApi(HttpStatus.FORBIDDEN, 'SIN_PERMISO', 'Tu cuenta está deshabilitada. Contactá al administrador.');
        }

        // 4. Si es de unos novios: ¿su boda no está suspendida? (de paso, se obtiene el slug)
        const slug = await this.verificarBoda(usuario);

        // 5. Crear el token
        const datosDelToken: TokenPayload = {
            sub: String(usuario._id),
            rol: usuario.rol,
        };
        if (usuario.bodaId !== undefined) {
            datosDelToken.bodaId = String(usuario.bodaId);
        }
        const tokenGenerado = await this.generarToken(datosDelToken);

        const resultado = {
            token: tokenGenerado.token,
            vence: tokenGenerado.vence,
            usuario: this.datosPublicos(usuario, slug),
        };
        return resultado;
    }

    /** El AuthGuard ya validó el token. Se revisa que el usuario siga existiendo y activo (como en TP2) */
    async autorizar(payload: TokenPayload) {
        const usuario = await this.usuariosService.buscarPorId(payload.sub);

        if (usuario === null) {
            throw new ErrorApi(HttpStatus.UNAUTHORIZED, 'NO_AUTENTICADO', 'Tu sesión ya no es válida. Volvé a iniciar sesión.');
        }
        if (!usuario.activo) {
            throw new ErrorApi(HttpStatus.UNAUTHORIZED, 'NO_AUTENTICADO', 'Tu sesión ya no es válida. Volvé a iniciar sesión.');
        }

        const slug = await this.verificarBoda(usuario);

        // exp viene en segundos; Date necesita milisegundos (por eso * 1000)
        let vence = '';
        if (payload.exp !== undefined) {
            vence = new Date(payload.exp * 1000).toISOString();
        }

        const resultado = {
            usuario: this.datosPublicos(usuario, slug),
            vence: vence,
        };
        return resultado;
    }

    async cambiarPassword(payload: TokenPayload, dto: CambiarPasswordDto) {
        const usuario = await this.usuariosService.buscarPorIdConPassword(payload.sub);
        if (usuario === null) {
            throw new ErrorApi(HttpStatus.UNAUTHORIZED, 'NO_AUTENTICADO', 'Tu sesión ya no es válida. Volvé a iniciar sesión.');
        }

        const actualValida = await bcrypt.compare(dto.passwordActual, usuario.password);
        if (!actualValida) {
            throw new ErrorApi(HttpStatus.UNAUTHORIZED, 'CREDENCIALES_INVALIDAS', 'La contraseña actual no es correcta.');
        }

        await this.usuariosService.cambiarPassword(payload.sub, dto.passwordNueva);
    }

    // ---------- Ayudantes privados ----------

    /** Firma el token y devuelve también cuándo vence (en formato ISO) */
    private async generarToken(datosDelToken: TokenPayload) {
        const token = await this.jwtService.signAsync(datosDelToken);

        // Se lee el token recién creado para saber su vencimiento (exp, en segundos)
        const contenido = this.jwtService.decode<{ exp: number }>(token);
        const vence = new Date(contenido.exp * 1000).toISOString();

        const resultado = {
            token: token,
            vence: vence,
        };
        return resultado;
    }

    /** Lo que el front necesita saber del usuario (nunca la contraseña) */
    private datosPublicos(usuario: DatosUsuario, slug: string | undefined) {
        let bodaId: string | undefined = undefined;
        if (usuario.bodaId !== undefined) {
            bodaId = String(usuario.bodaId);
        }

        const datos = {
            id: String(usuario._id),
            email: usuario.email,
            nombre: usuario.nombre,
            rol: usuario.rol,
            bodaId: bodaId,
            debeCambiarPassword: usuario.debeCambiarPassword,
            slug: slug,
        };
        return datos;
    }

    /**
     * Para novios: devuelve el slug de su boda, o corta con 403 si la boda fue suspendida (o ya no existe).
     * Para el superadmin no hay boda: devuelve undefined.
     */
    private async verificarBoda(usuario: { rol: Rol; bodaId?: unknown }) {
        if (usuario.rol !== Rol.NOVIOS) {
            return undefined;
        }

        const sinAcceso = new ErrorApi(
            HttpStatus.FORBIDDEN,
            'SIN_PERMISO',
            'El acceso a esta invitación está suspendido. Contactá al administrador.',
        );

        if (usuario.bodaId === undefined) {
            throw sinAcceso;
        }

        // buscarPorIdOFallar LANZA un error si la boda no existe.
        // Acá no queremos ese error: si no existe, se trata igual que una boda suspendida.
        let boda: DatosBoda | null = null;
        try {
            boda = await this.bodasService.buscarPorIdOFallar(String(usuario.bodaId));
        } catch (error) {
            boda = null;
        }

        if (boda === null) {
            throw sinAcceso;
        }
        if (boda.estado === EstadoBoda.SUSPENDIDA) {
            throw sinAcceso;
        }

        return boda.slug;
    }
}