import { Transform } from 'class-transformer';
import type { TransformFnParams } from 'class-transformer';

/**
 * Para los DTOs: saca los espacios del principio y del final.
 * Si queda vacío, lo convierte en undefined, así un campo opcional enviado
 * como "" se trata como "no enviado" (y uno obligatorio falla con su mensaje).
 */
export function Recortar() {
    return Transform(function (parametros: TransformFnParams) {
        const valor = parametros.value;

        // Si no es un texto (ej. un número), se deja como vino
        if (typeof valor !== 'string') {
            return valor;
        }

        const recortado = valor.trim();

        if (recortado === '') {
            return undefined;
        } else {
            return recortado;
        }
    });
}