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
    ValidateNested
} from 'class-validator';
import { NormalizarTelefono } from '../../common/decorators/normalizar-telefono.decorator.js';
import { Recortar } from '../../common/decorators/recortar.decorator.js';
import { RestriccionesDto } from './restricciones.dto.js';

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
    @IsString({ message: 'El telefono debe ser un texto' })
    @IsNotEmpty({ message: 'El telefono es obligatorio' })
    @Matches(/^549\d{10}$/, { message: 'El teléfono no es un número argentino válido' })
    telefono: string;

    @IsBoolean()
    asiste: boolean;

    @ValidateIf((o: CreateConfirmacionDto) => o.asiste === true)
    @IsInt({ message: 'La cantidad de personas debe ser un número entero' })
    @Min(1, { message: 'La cantidad de personas debe ser al menos 1' })
    @Max(10, { message: 'La cantidad de personas puede ser como máximo 10' })
    cantidadPersonas?: number;

    @ValidateIf((o: CreateConfirmacionDto) => o.asiste === true)
    @IsOptional()
    @ValidateNested()
    @Type(() => RestriccionesDto)
    restricciones?: RestriccionesDto;

    @ValidateIf((o: CreateConfirmacionDto) => o.asiste === true && (o.restricciones?.alergias ?? 0) > 0)
    @Recortar()
    @IsString({ message: 'El detalle de alergias debe ser un texto' })
    @IsNotEmpty({ message: 'Contanos a qué son las alergias' })
    @MaxLength(200, { message: 'El detalle de alergias no puede superar los 200 caracteres' })
    detalleAlergias?: string;

    @Recortar()
    @IsOptional()
    @IsString({ message: 'El mensaje debe ser un texto'})
    @MaxLength(500, { message: 'El mensaje no puede superar los 500 caracteres'})
    mensaje?: string;

    @IsOptional()
    @IsBoolean()
    reemplazar?: boolean;

    @Recortar()
    @IsOptional()
    @IsString()
    sitioWeb?: string;
}