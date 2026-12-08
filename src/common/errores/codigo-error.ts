// Códigos fijos del contrato (API.md, sección 2).
// El front decide qué mostrar según el código, nunca según el texto del mensaje.
export const CODIGOS_ERROR = [
    'DATOS_INVALIDOS',
    'CREDENCIALES_INVALIDAS',
    'NO_AUTENTICADO',
    'PLAZO_VENCIDO',
    'NO_ENCONTRADO',
    'CONFIRMACION_DUPLICADA',
    'DEMASIADAS_SOLICITUDES',
    'ERROR_INTERNO',
] as const;

export type CodigoError = (typeof CODIGOS_ERROR)[number];