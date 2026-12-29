import { Type } from 'class-transformer';
import { IsDefined, IsString, Matches, MaxLength, MinLength, ValidateNested } from 'class-validator';
import { Recortar } from '../../common/decorators/recortar.decorator.js';
import { FORMATO_SLUG } from '../formatos.js';
import { EventoDto, NoviosDto, tipoEvento, tipoNovios } from './subdocumentos.dto.js';

/** Alta de una boda (solo superadmin). El resto de la configuración arranca con los valores por defecto */
export class CrearBodaDto {
    @Recortar()
    @IsString({ message: 'El slug debe ser un texto' })
    @MinLength(3, { message: 'El slug debe tener al menos 3 caracteres' })
    @MaxLength(60, { message: 'El slug no puede superar los 60 caracteres' })
    @Matches(FORMATO_SLUG, { message: 'El slug solo puede tener minúsculas, números y guiones (ej. ana-y-pedro)' })
    slug: string;

    @IsDefined({ message: 'Faltan los nombres de los novios' })
    @ValidateNested()
    @Type(tipoNovios)
    novios: NoviosDto;

    @IsDefined({ message: 'Falta la fecha del evento' })
    @ValidateNested()
    @Type(tipoEvento)
    evento: EventoDto;
}