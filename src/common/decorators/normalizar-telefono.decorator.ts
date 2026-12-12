import { Transform } from 'class-transformer';
import { normalizarTelefono } from '../utils/normalizar-telefono.js';

export function NormalizarTelefono() {
    return Transform(({ value }) => {
        if (typeof value !== 'string') return value;
        const recortado = value.trim();
        if(recortado === '') return undefined;
        return normalizarTelefono(recortado) ?? recortado;
    });
}