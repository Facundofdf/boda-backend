import { Type } from 'class-transformer';
import {
    IsBoolean,
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsString,
    Matches,
    Max,
    MaxLength,
    Min,
    MinLength,
    ValidateIf,
    ValidateNested,
} from 'class-validator';
import { NormalizarTelefono } from '../../common/decorators/normalizar-telefono.decorator.js';
import { Recortar } from '../../common/decorators/recortar.decorator.js';
import { RestriccionesDto } from './restricciones.dto.js';

// ---------- Condiciones para @ValidateIf ----------
// @ValidateIf(condición): los demás validadores del campo solo se ejecutan si la condición da true.

/** ¿El invitado dijo que asiste? */
function siAsiste(confirmacion: CreateConfirmacionDto): boolean {
    return confirmacion.asiste === true;
}

/** ¿Asiste y hay al menos una persona con alergias? */
function siTieneAlergias(confirmacion: CreateConfirmacionDto): boolean {
    if (confirmacion.asiste !== true) {
        return false;
    }
    if (confirmacion.restricciones === undefined) {
        return false;
    }
    if (confirmacion.restricciones.alergias === undefined) {
        return false;
    }
    return confirmacion.restricciones.alergias > 0;
}

/** Para @Type: le dice a class-transformer qué clase usar para el objeto de restricciones */
function claseRestricciones() {
    return RestriccionesDto;
}

// ---------- DTO ----------

export class CreateConfirmacionDto {
    @Recortar()
    @IsString({ message: 'El nombre debe ser un texto' })
    @IsNotEmpty({ message: 'El nombre es obligatorio' })
    @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres' })
    @MaxLength(50, { message: 'El nombre no puede superar los 50 caracteres' })
    nombre: string;

    @Recortar()
    @IsOptional()
    @IsString({ message: 'El apellido o grupo familiar debe ser un texto' })
    @MaxLength(60, { message: 'El apellido o grupo familiar no puede superar los 60 caracteres' })
    apellidoOGrupo?: string;

    @NormalizarTelefono()
    @IsString({ message: 'El teléfono debe ser un texto' })
    @IsNotEmpty({ message: 'El teléfono es obligatorio' })
    @Matches(/^549\d{10}$/, { message: 'El teléfono no es un número argentino válido' })
    telefono: string;

    @IsBoolean({ message: 'Indicá si asistís o no' })
    asiste: boolean;

    // Solo se valida si asiste (si no asiste, el service la pone en 0)
    @ValidateIf(siAsiste)
    @IsInt({ message: 'La cantidad de personas debe ser un número entero' })
    @Min(1, { message: 'La cantidad de personas debe ser al menos 1' })
    @Max(10, { message: 'La cantidad de personas puede ser como máximo 10' })
    cantidadPersonas?: number;

    // @ValidateNested + @Type: valida el objeto de adentro con su propio DTO
    @ValidateIf(siAsiste)
    @IsOptional()
    @ValidateNested()
    @Type(claseRestricciones)
    restricciones?: RestriccionesDto;

    // Solo es obligatorio si asiste y hay al menos una persona con alergias
    @ValidateIf(siTieneAlergias)
    @Recortar()
    @IsString({ message: 'El detalle de alergias debe ser un texto' })
    @IsNotEmpty({ message: 'Contanos a qué son las alergias' })
    @MaxLength(200, { message: 'El detalle de alergias no puede superar los 200 caracteres' })
    detalleAlergias?: string;

    @Recortar()
    @IsOptional()
    @IsString({ message: 'El mensaje debe ser un texto' })
    @MaxLength(500, { message: 'El mensaje no puede superar los 500 caracteres' })
    mensaje?: string;

    // true cuando el invitado eligió "Actualizar" en el modal de duplicado
    @IsOptional()
    @IsBoolean()
    reemplazar?: boolean;

    // Honeypot: campo oculto. Una persona lo deja vacío, un bot lo completa
    @Recortar()
    @IsOptional()
    @IsString()
    sitioWeb?: string;
}