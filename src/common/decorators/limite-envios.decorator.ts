import { SetMetadata } from '@nestjs/common';
import type { Limite } from '../limites.js';

export const CLAVE_LIMITE = 'limiteEnvios';

/** Cambia el límite de envíos solo en la ruta donde se usa (si no se usa, rige LIMITE_GENERAL) */
export const LimiteEnvios = (limite: Limite) => SetMetadata(CLAVE_LIMITE, limite);