import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Response } from 'express';
import type { CodigoError } from './codigo-error.js';
import { ErrorApi } from './error-api.js';

// Para los errores que lanza Nest solo (validación, rutas inexistentes, throttler, guards)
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
    NO_ENCONTRADO: 'No se encontró lo que buscabas.',
    DEMASIADAS_SOLICITUDES: 'Hiciste muchos envíos seguidos. Esperá unos minutos y volvé a intentar.',
    ERROR_INTERNO: 'Ocurrió un error inesperado. Intentá de nuevo más tarde.',
    SIN_PERMISO: 'No tenés permiso para realizar esta acción.',
    CONFLICTO: 'Ya existe un registro con esos datos.',
};

/**
 * Atrapa TODOS los errores y les da el formato del contrato:
 * { statusCode, codigo, mensaje, ...extra }
 */
@Catch()
export class FiltroErrores implements ExceptionFilter {
    private readonly logger = new Logger(FiltroErrores.name);

    catch(error: unknown, host: ArgumentsHost) {
        const res = host.switchToHttp().getResponse<Response>();

        // 1. Nuestros errores: ya traen código, mensaje y extras
        if (error instanceof ErrorApi) {
            const statusCode = error.getStatus();
            return res.status(statusCode).json({
                statusCode,
                codigo: error.codigo,
                mensaje: error.mensaje,
                ...error.extra,
            });
        }

        // 2. Errores HTTP de Nest (ValidationPipe, 404 de ruta, throttler, etc.)
        if (error instanceof HttpException) {
            const statusCode = error.getStatus();
            const codigo = CODIGO_POR_ESTADO[statusCode] ?? 'ERROR_INTERNO';
            const cuerpo = { statusCode, codigo, mensaje: MENSAJE_POR_CODIGO[codigo] };

            // El ValidationPipe devuelve la lista de errores en "message": la pasamos como "detalles"
            if (codigo === 'DATOS_INVALIDOS') {
                const respuesta = error.getResponse();
                const message = typeof respuesta === 'object' ? (respuesta as { message?: unknown }).message : respuesta;
                const detalles = Array.isArray(message) ? message : [String(message)];
                return res.status(statusCode).json({ ...cuerpo, detalles });
            }

            return res.status(statusCode).json(cuerpo);
        }

        // 3. Cualquier otro error (bug, Mongo caído, etc.): se loguea y no se muestra el detalle
        this.logger.error(error instanceof Error ? error.stack : String(error));
        return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
            statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
            codigo: 'ERROR_INTERNO',
            mensaje: MENSAJE_POR_CODIGO.ERROR_INTERNO,
        });
    }
}