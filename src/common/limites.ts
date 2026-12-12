// Límites de envío por IP (API.md, sección 1). ttl = ventana de tiempo en milisegundos.
const MINUTO = 60_000;

/** Para todo lo que no tenga un límite propio */
export const LIMITE_GENERAL = { ttl: MINUTO, limit: 100 };

/** POST /canciones y POST /confirmaciones */
export const LIMITE_FORMULARIOS = { default: { ttl: 10 * MINUTO, limit: 10 } };

/** POST /autenticacion/login (se usa en el paso 5) */
export const LIMITE_LOGIN = { default: { ttl: 15 * MINUTO, limit: 5 } };

export const LIMITE_CANCIONES = { default: { ttl: 10 * MINUTO, limit: 30 } };