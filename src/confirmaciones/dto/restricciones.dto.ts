import { IsInt, IsOptional, Max, Min } from 'class-validator';

const MENSAJE_ENTERO = 'Cada restricción debe ser un número entero';
const MENSAJE_MINIMO = 'Las restricciones no pueden ser negativas';
const MENSAJE_MAXIMO = 'Cada restricción puede ser como máximo 10';

export class RestriccionesDto {
    @IsOptional()
    @IsInt({ message: MENSAJE_ENTERO})
    @Min(0, { message: MENSAJE_MINIMO})
    @Max(10, { message: MENSAJE_MAXIMO})
    vegetariano?: number;

    @IsOptional()
    @IsInt({ message: MENSAJE_ENTERO})
    @Min(0, { message: MENSAJE_MINIMO})
    @Max(10, { message: MENSAJE_MAXIMO})
    vegano?: number;

    @IsOptional()
    @IsInt({ message: MENSAJE_ENTERO})
    @Min(0, { message: MENSAJE_MINIMO})
    @Max(10, { message: MENSAJE_MAXIMO})
    celiaco?: number;

    @IsOptional()
    @IsInt({ message: MENSAJE_ENTERO})
    @Min(0, { message: MENSAJE_MINIMO})
    @Max(10, { message: MENSAJE_MAXIMO})
    diabetes?: number;

    @IsOptional()
    @IsInt({ message: MENSAJE_ENTERO})
    @Min(0, { message: MENSAJE_MINIMO})
    @Max(10, { message: MENSAJE_MAXIMO})
    alergias?: number;
}