import { CanActivate, ExecutionContext, HttpStatus, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { TokenPayload } from '../../autenticacion/token-payload.js';
import type { Rol } from '../../usuarios/entities/usuario.entity.js';
import { CLAVE_ROLES } from '../decorators/roles.decorator.js';
import { ErrorApi } from '../errores/error-api.js';

/**
 * Deja pasar solo a los roles indicados con @Roles([...]).
 * Va SIEMPRE después del AuthGuard, porque usa el request.user que deja ese guard.
 */
@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private readonly reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        // Leer los roles que pide la ruta: primero en el método y, si no tiene, en el controller
        const roles = this.reflector.getAllAndOverride<Rol[]>(CLAVE_ROLES, [context.getHandler(), context.getClass()]);

        // La ruta no pide un rol en particular: puede pasar cualquiera que esté logueado
        if (roles === undefined || roles.length === 0) {
            return true;
        }

        // El usuario que dejó el AuthGuard
        const request = context.switchToHttp().getRequest<{ user?: TokenPayload }>();
        const usuario = request.user;

        if (usuario === undefined) {
            throw new ErrorApi(HttpStatus.FORBIDDEN, 'SIN_PERMISO', 'No tenés permiso para realizar esta acción.');
        }

        const tieneElRol = roles.includes(usuario.rol);
        if (!tieneElRol) {
            throw new ErrorApi(HttpStatus.FORBIDDEN, 'SIN_PERMISO', 'No tenés permiso para realizar esta acción.');
        }

        return true;
    }
}