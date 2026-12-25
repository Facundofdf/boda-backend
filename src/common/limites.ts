// Límites de envío por IP (API.md, sección 1). ttl = ventana de tiempo en milisegundos.
const MINUTO = 60_000;

export interface Limite {
    ttl: number;
    limit: number;
}

/** Para todo lo que no tenga un límite propio */
export const LIMITE_GENERAL: Limite = { ttl: MINUTO, limit: 100 };

/** POST /confirmaciones */
export const LIMITE_FORMULARIOS: Limite = { ttl: 10 * MINUTO, limit: 20 };

/** POST /canciones */
export const LIMITE_CANCIONES: Limite = { ttl: 10 * MINUTO, limit: 30 };

/** POST /autenticacion/login */
export const LIMITE_LOGIN: Limite = { ttl: 15 * MINUTO, limit: 15 };