import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, Res, UseGuards } from '@nestjs/common';
import { AdminToken, AutenticacionService } from './autenticacion.service.js';
import { LoginDto } from './dto/login.dto.js';
import { LIMITE_LOGIN } from '../common/limites.js';
import type { Response } from 'express';
import { LimiteEnvios } from '../common/decorators/limite-envios.decorator.js';
import { AuthGuard } from '../common/guards/auth.guard.js';

const OPCIONES_COOKIE = {
    httpOnly: true, // JavaScript del navegador no puede leerla
    sameSite: 'lax' as const, // Solo se envía en peticiones del mismo sitio (y al entrar por un link)
    secure: !!process.env.VERCEL, // Solo por HTTPS en producción; en local funciona por http
}

@Controller('autenticacion')
export class AutenticacionController {

    constructor(private readonly autenticacionService: AutenticacionService) { }

    @Post('login')
    @LimiteEnvios(LIMITE_LOGIN)
    @HttpCode(HttpStatus.OK)
    async login(
        @Body() loginDto: LoginDto,
        @Res({ passthrough: true}) res: Response,
    ) {
        const { token, vence, usuario } = await this.autenticacionService.login(loginDto);
        this.setTokenCookie(res, token, vence);
        return { usuario, vence };
    }

    @Post('logout')
    @HttpCode(HttpStatus.NO_CONTENT)
    logout(@Res({ passthrough: true }) res: Response) {
        res.clearCookie('access_token', OPCIONES_COOKIE);
    }

    @UseGuards(AuthGuard)
    @Get('autorizar')
    autorizar(
        @Req() req: { user: AdminToken},
    ) {
        return this.autenticacionService.autorizar(req.user);
    }

    private setTokenCookie(res: Response, token: string, vence: string) {
        res.cookie('access_token', token, { ...OPCIONES_COOKIE, expires: new Date(vence) });
    }
}