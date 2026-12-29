import { CanActivate, ExecutionContext, HttpStatus, Injectable } from '@nestjs/common';
import type { TokenPayload } from '../../autenticacion/token-payload.js';
import { Rol } from '../../usuarios/entities/usuario.entity.js';
import { ErrorApi } from '../errores/error-api.js';

/**
 * Para rutas con :bodaId. Deja pasar:
 *  - al superadmin (puede gestionar todas las bodas)
 *  - a los novios SOLO si el bodaId de su token es el de la ruta
 * Cualquier otro caso: 403. Va siempre DESPUÉS del AuthGuard (usa request.user).
 */
@Injectable()
export class AccesoBodaGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
        const request = context.switchToHttp().getRequest<{ user?: TokenPayload; params: { bodaId?: string } }>();
        const usuario = request.user;
        const bodaIdDeLaRuta = request.params.bodaId;

        // Sin usuario (no debería pasar si el AuthGuard va antes): no se deja pasar
        if (usuario === undefined) {
            throw new ErrorApi(HttpStatus.FORBIDDEN, 'SIN_PERMISO', 'No tenés permiso para acceder a esta boda.');
        }

        // El superadmin puede acceder a todas las bodas
        if (usuario.rol === Rol.SUPERADMIN) {
            return true;
        }

        // Los novios, solo a la suya: el bodaId del token tiene que ser el de la ruta.
        // Se pregunta también que el token TENGA bodaId: si los dos fueran undefined, serían "iguales"
        if (usuario.rol === Rol.NOVIOS) {
            if (usuario.bodaId !== undefined && usuario.bodaId === bodaIdDeLaRuta) {
                return true;
            }
        }

        // Cualquier otro caso: no tiene permiso
        throw new ErrorApi(HttpStatus.FORBIDDEN, 'SIN_PERMISO', 'No tenés permiso para acceder a esta boda.');
    }
}