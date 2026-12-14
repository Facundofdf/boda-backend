import { CanActivate, ExecutionContext, HttpStatus, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { ErrorApi } from '../errores/error-api.js';

@Injectable()
export class AuthGuard implements CanActivate {

    constructor(private readonly jwtService: JwtService) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const token = this.extractTokenFromCookie(request);
        if (!token) {
            throw new ErrorApi(HttpStatus.UNAUTHORIZED, 'NO_AUTENTICADO', 'Tenés que iniciar sesión.');
        }
        try {
            const payload = await this.jwtService.verifyAsync(token);
            request['user'] = payload;
        } catch {
            throw new ErrorApi(HttpStatus.UNAUTHORIZED, 'NO_AUTENTICADO', 'Tu sesión expiró. Volvé a iniciar sesión.');
        }
        return true;
    }

    private extractTokenFromCookie(request: Request): string | undefined {
        if (request.cookies && request.cookies['access_token']) {
            return request.cookies['access_token'];
        }
        return undefined;
    }
}