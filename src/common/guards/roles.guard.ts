import { CanActivate, ExecutionContext, HttpStatus, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { TokenPayload } from '../../autenticacion/token-payload.js';
import type { Rol } from '../../usuarios/entities/usuario.entity.js';
import { CLAVE_ROLES } from '../decorators/roles.decorator.js';
import { ErrorApi } from '../errores/error-api.js';

/**
 * Deja pasar solo a los roles indicados con @Roles(...).
 * Va SIEMPRE después del AuthGuard, porque usa el request.user que deja ese guard.
 */
@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private readonly reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const roles = this.reflector.getAllAndOverride<Rol[]>(CLAVE_ROLES, [context.getHandler(), context.getClass()]);
        if (!roles || roles.length === 0) return true; // la ruta no pide un rol en particular

        const { user } = context.switchToHttp().getRequest<{ user?: TokenPayload }>();
        if (!user || !roles.includes(user.rol)) {
            throw new ErrorApi(HttpStatus.FORBIDDEN, 'SIN_PERMISO', 'No tenés permiso para realizar esta acción.');
        }
        return true;
    }
}