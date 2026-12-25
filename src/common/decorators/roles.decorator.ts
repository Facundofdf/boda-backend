import { SetMetadata } from '@nestjs/common';
import type { Rol } from '../../usuarios/entities/usuario.entity.js';

export const CLAVE_ROLES = 'roles';

/** Restringe una ruta (o un controller entero) a ciertos roles. Ej: @Roles(Rol.SUPERADMIN) */
export const Roles = (...roles: Rol[]) => SetMetadata(CLAVE_ROLES, roles);