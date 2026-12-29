import { SetMetadata } from '@nestjs/common';
import type { Limite } from '../limites.js';

export const CLAVE_LIMITE = 'limiteEnvios';

/**
 * Cambia el límite de envíos solo en la ruta donde se usa (si no se usa, rige LIMITE_GENERAL).
 * SetMetadata "pega" el límite a la ruta, y el LimiteSolicitudesGuard lo lee.
 */
export function LimiteEnvios(limite: Limite) {
    return SetMetadata(CLAVE_LIMITE, limite);
}