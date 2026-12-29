import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, Res, UseGuards } from '@nestjs/common';
import type { CookieOptions, Response } from 'express';
import { LimiteEnvios } from '../common/decorators/limite-envios.decorator.js';
import { AuthGuard } from '../common/guards/auth.guard.js';
import { LIMITE_LOGIN } from '../common/limites.js';
import { AutenticacionService } from './autenticacion.service.js';
import { CambiarPasswordDto } from './dto/cambiar-password.dto.js';
import { LoginDto } from './dto/login.dto.js';
import type { TokenPayload } from './token-payload.js';

// En Vercel existe la variable VERCEL. En local no existe.
const estaEnVercel = process.env.VERCEL !== undefined;

// Las mismas opciones al crear y al borrar la cookie (si no coinciden, el navegador no la borra)
const OPCIONES_COOKIE: CookieOptions = {
    httpOnly: true, // JavaScript del navegador no puede leerla
    sameSite: 'lax', // Solo se envía en peticiones del mismo sitio (y al entrar por un link)
    secure: estaEnVercel, // Solo por HTTPS en producción; en local funciona por http
};

@Controller('autenticacion')
export class AutenticacionController {
    constructor(private readonly autenticacionService: AutenticacionService) { }

    @Post('login')
    @LimiteEnvios(LIMITE_LOGIN)
    @HttpCode(HttpStatus.OK)
    async login(
        @Body() loginDto: LoginDto,
        @Res({ passthrough: true }) res: Response,
    ) {
        const resultado = await this.autenticacionService.login(loginDto);

        // El token va en la cookie (el front nunca lo ve)
        this.guardarTokenEnCookie(res, resultado.token, resultado.vence);

        // Al front solo le llegan los datos del usuario y cuándo vence la sesión
        const respuesta = {
            usuario: resultado.usuario,
            vence: resultado.vence,
        };
        return respuesta;
    }

    @Post('logout')
    @HttpCode(HttpStatus.NO_CONTENT)
    logout(@Res({ passthrough: true }) res: Response) {
        res.clearCookie('access_token', OPCIONES_COOKIE);
    }

    @UseGuards(AuthGuard)
    @Get('autorizar')
    async autorizar(@Req() req: { user: TokenPayload }) {
        const resultado = await this.autenticacionService.autorizar(req.user);
        return resultado;
    }

    @UseGuards(AuthGuard)
    @Post('cambiar-password')
    @HttpCode(HttpStatus.NO_CONTENT)
    async cambiarPassword(
        @Req() req: { user: TokenPayload },
        @Body() dto: CambiarPasswordDto,
    ) {
        await this.autenticacionService.cambiarPassword(req.user, dto);
    }

    /** Crea la cookie con el token. Vence en la misma fecha que el token */
    private guardarTokenEnCookie(res: Response, token: string, vence: string) {
        const opciones: CookieOptions = {
            httpOnly: OPCIONES_COOKIE.httpOnly,
            sameSite: OPCIONES_COOKIE.sameSite,
            secure: OPCIONES_COOKIE.secure,
            expires: new Date(vence),
        };
        res.cookie('access_token', token, opciones);
    }
}