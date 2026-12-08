import { HttpException, HttpStatus } from '@nestjs/common';
import type { CodigoError } from './codigo-error.js';

/**
 * Error de la API con código del contrato.
 * Uso: throw new ErrorApi(HttpStatus.CONFLICT, 'CONFIRMACION_DUPLICADA', 'Ya existe...', { confirmacionExistente });
 * "extra" se agrega tal cual a la respuesta (ej. confirmacionExistente).
 */
export class ErrorApi extends HttpException {
    constructor(
        estado: HttpStatus,
        readonly codigo: CodigoError,
        readonly mensaje: string,
        readonly extra: Record<string, unknown> = {},
    ) {
        super(mensaje, estado);
    }
}