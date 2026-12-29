import { SetMetadata } from '@nestjs/common';
import type { Rol } from '../../usuarios/entities/usuario.entity.js';

export const CLAVE_ROLES = 'roles';

/**
 * Restringe una ruta (o un controller entero) a ciertos roles.
 * Recibe una lista de roles. Ejemplos:
 *   @Roles([Rol.SUPERADMIN])
 *   @Roles([Rol.SUPERADMIN, Rol.NOVIOS])
 */
export function Roles(roles: Rol[]) {
    return SetMetadata(CLAVE_ROLES, roles);
}