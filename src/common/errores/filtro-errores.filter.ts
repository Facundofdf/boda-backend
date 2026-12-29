import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Response } from 'express';
import type { CodigoError } from './codigo-error.js';
import { ErrorApi } from './error-api.js';

// Para los errores que lanza Nest solo (validación, rutas inexistentes, límite de envíos, guards).
// Las claves entre corchetes [HttpStatus.BAD_REQUEST] son el número del estado (ej. 400).
const CODIGO_POR_ESTADO: Partial<Record<number, CodigoError>> = {
    [HttpStatus.BAD_REQUEST]: 'DATOS_INVALIDOS',
    [HttpStatus.UNAUTHORIZED]: 'NO_AUTENTICADO',
    [HttpStatus.FORBIDDEN]: 'SIN_PERMISO',
    [HttpStatus.NOT_FOUND]: 'NO_ENCONTRADO',
    [HttpStatus.CONFLICT]: 'CONFLICTO',
    [HttpStatus.TOO_MANY_REQUESTS]: 'DEMASIADAS_SOLICITUDES',
};

const MENSAJE_POR_CODIGO: Partial<Record<CodigoError, string>> = {
    DATOS_INVALIDOS: 'Revisá los datos ingresados.',
    NO_AUTENTICADO: 'Tenés que iniciar sesión.',
    SIN_PERMISO: 'No tenés permiso para realizar esta acción.',
    NO_ENCONTRADO: 'No se encontró lo que buscabas.',
    CONFLICTO: 'Ya existe un registro con esos datos.',
    DEMASIADAS_SOLICITUDES: 'Hiciste muchos envíos seguidos. Esperá unos minutos y volvé a intentar.',
    ERROR_INTERNO: 'Ocurrió un error inesperado. Intentá de nuevo más tarde.',
};

/**
 * Atrapa TODOS los errores y les da el formato del contrato:
 * { statusCode, codigo, mensaje } (más los datos extra, si los hay)
 */
@Catch()
export class FiltroErrores implements ExceptionFilter {
    private readonly logger = new Logger(FiltroErrores.name);

    catch(error: unknown, host: ArgumentsHost) {
        const respuestaHttp = host.switchToHttp().getResponse<Response>();

        // ---------- 1. Nuestros errores: ya traen código, mensaje y extras ----------
        if (error instanceof ErrorApi) {
            const statusCode = error.getStatus();

            const cuerpo: Record<string, unknown> = {};
            cuerpo.statusCode = statusCode;
            cuerpo.codigo = error.codigo;
            cuerpo.mensaje = error.mensaje;

            // Copiar cada dato extra (ej. confirmacionExistente) al cuerpo de la respuesta
            const clavesExtra = Object.keys(error.extra);
            for (const clave of clavesExtra) {
                cuerpo[clave] = error.extra[clave];
            }

            return respuestaHttp.status(statusCode).json(cuerpo);
        }

        // ---------- 2. Errores HTTP de Nest (validación, ruta inexistente, etc.) ----------
        if (error instanceof HttpException) {
            const statusCode = error.getStatus();

            // Buscar el código según el estado; si no está en la tabla, es un error interno
            let codigo: CodigoError = 'ERROR_INTERNO';
            const codigoEncontrado = CODIGO_POR_ESTADO[statusCode];
            if (codigoEncontrado !== undefined) {
                codigo = codigoEncontrado;
            }

            const cuerpo: Record<string, unknown> = {};
            cuerpo.statusCode = statusCode;
            cuerpo.codigo = codigo;
            cuerpo.mensaje = MENSAJE_POR_CODIGO[codigo];

            // El ValidationPipe pone la lista de errores en "message": la pasamos como "detalles"
            if (codigo === 'DATOS_INVALIDOS') {
                cuerpo.detalles = this.obtenerDetalles(error);
            }

            return respuestaHttp.status(statusCode).json(cuerpo);
        }

        // ---------- 3. Cualquier otro error (bug, Mongo caído, etc.) ----------
        // Se registra en el log (para nosotros) y al usuario solo le llega un mensaje genérico
        if (error instanceof Error) {
            this.logger.error(error.stack);
        } else {
            this.logger.error(String(error));
        }

        const cuerpo: Record<string, unknown> = {};
        cuerpo.statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
        cuerpo.codigo = 'ERROR_INTERNO';
        cuerpo.mensaje = MENSAJE_POR_CODIGO.ERROR_INTERNO;

        return respuestaHttp.status(HttpStatus.INTERNAL_SERVER_ERROR).json(cuerpo);
    }

    /**
     * Saca la lista de errores de validación de un error de Nest.
     * Nest la guarda en la propiedad "message", que puede ser una lista de textos o un texto solo.
     */
    private obtenerDetalles(error: HttpException): string[] {
        const respuesta = error.getResponse();

        // getResponse() puede devolver un texto o un objeto
        let message: unknown;
        if (typeof respuesta === 'object') {
            const respuestaComoObjeto = respuesta as { message?: unknown };
            message = respuestaComoObjeto.message;
        } else {
            message = respuesta;
        }

        if (Array.isArray(message)) {
            return message;
        } else {
            return [String(message)];
        }
    }
}