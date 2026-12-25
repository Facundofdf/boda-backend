import type { Rol } from '../usuarios/entities/usuario.entity.js';

/** Lo que va adentro del token, y lo que el AuthGuard deja en request.user */
export interface TokenPayload {
    sub: string; // id del usuario
    rol: Rol;
    bodaId?: string; // solo novios
    iat?: number; // cuándo se creó (segundos)
    exp?: number; // cuándo vence (segundos)
}