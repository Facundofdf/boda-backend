import { Transform } from 'class-transformer';
import type { TransformFnParams } from 'class-transformer';
import { normalizarTelefono } from '../utils/normalizar-telefono.js';

/**
 * Para los DTOs: recorta el teléfono y lo pasa al formato 549 + 10 dígitos.
 * Si no se puede normalizar, deja el texto como vino (y el @Matches del DTO lo rechaza).
 */
export function NormalizarTelefono() {
    return Transform(function (parametros: TransformFnParams) {
        const valor = parametros.value;

        if (typeof valor !== 'string') {
            return valor;
        }

        const recortado = valor.trim();

        if (recortado === '') {
            return undefined;
        }

        const normalizado = normalizarTelefono(recortado);

        // normalizarTelefono devuelve null si el número no es válido
        if (normalizado === null) {
            return recortado;
        } else {
            return normalizado;
        }
    });
}