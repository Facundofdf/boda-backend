// Un código genérico por estado HTTP, y especiales SOLO cuando el front tiene que reaccionar distinto.
// Regla: no agregar códigos nuevos salvo que el front los necesite para decidir qué hacer.
export const CODIGOS_ERROR = [
    'DATOS_INVALIDOS', // 400
    'NO_AUTENTICADO', // 401
    'CREDENCIALES_INVALIDAS', // 401 - login o contraseña actual incorrecta
    'SIN_PERMISO', // 403
    'PLAZO_VENCIDO', // 403 - el front deshabilita el formulario
    'NO_ENCONTRADO', // 404
    'CONFLICTO', // 409
    'CONFIRMACION_DUPLICADA', // 409 - el front abre el modal Cancelar / Actualizar
    'DEMASIADAS_SOLICITUDES', // 429
    'ERROR_INTERNO', // 500
] as const;

export type CodigoError = (typeof CODIGOS_ERROR)[number];