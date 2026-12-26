import { CanActivate, ExecutionContext, HttpStatus, Injectable } from '@nestjs/common';
import type { TokenPayload } from '../../autenticacion/token-payload.js';
import { Rol } from '../../usuarios/entities/usuario.entity.js';
import { ErrorApi } from '../errores/error-api.js';

/**
 * Para rutas con :bodaId. Deja pasar:
 *  - al superadmin (puede gestionar todas las bodas)
 *  - a los novios SOLO si el bodaId de su token es el de la ruta
 * Va siempre DESPUÉS del AuthGuard (usa request.user).
 */
@Injectable()
export class AccesoBodaGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
        const req = context.switchToHttp().getRequest<{ user?: TokenPayload; params: { bodaId?: string } }>();
        const { user, params } = req;

        if (user?.rol === Rol.SUPERADMIN) return true;

        if (user?.rol === Rol.NOVIOS && user.bodaId && user.bodaId === params.bodaId) return true;

        throw new ErrorApi(HttpStatus.FORBIDDEN, 'SIN_PERMISO', 'No tenés permiso para acceder a esta boda.');
    }
}