import { Transform } from 'class-transformer';

/**
 * Para los DTOs: saca los espacios del principio y del final.
 * Si queda vacío, lo convierte en undefined, así un campo opcional enviado
 * como "" se trata como "no enviado" (y uno obligatorio falla con su mensaje).
 */
export function Recortar() {
    return Transform(({ value }) => {
        if (typeof value !== 'string') return value;
        const recortado = value.trim();
        return recortado === '' ? undefined : recortado;
    });
}