import { HttpException, HttpStatus } from '@nestjs/common';
import type { CodigoError } from './codigo-error.js';

/**
 * Error de la API con código del contrato.
 * Uso: throw new ErrorApi(HttpStatus.CONFLICT, 'CONFIRMACION_DUPLICADA', 'Ya existe...', { confirmacionExistente: datos });
 * "extra" es opcional: se agrega tal cual a la respuesta (ej. confirmacionExistente).
 */
export class ErrorApi extends HttpException {
    // Propiedades propias del error (además de las que ya tiene HttpException)
    readonly codigo: CodigoError;
    readonly mensaje: string;
    readonly extra: Record<string, unknown>;

    constructor(estado: HttpStatus, codigo: CodigoError, mensaje: string, extra?: Record<string, unknown>) {
        // super(...) llama al constructor de HttpException (la clase "padre")
        super(mensaje, estado);

        this.codigo = codigo;
        this.mensaje = mensaje;

        // Si no se pasaron datos extra, queda un objeto vacío
        if (extra === undefined) {
            this.extra = {};
        } else {
            this.extra = extra;
        }
    }
}