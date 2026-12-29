import { Type } from 'class-transformer';
import {
    ArrayMaxSize,
    IsArray,
    IsBoolean,
    IsDate,
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUrl,
    Matches,
    MaxLength,
    MinLength,
    ValidateNested,
} from 'class-validator';
import { Recortar } from '../../common/decorators/recortar.decorator.js';
import { FORMATO_CBU, FORMATO_COLOR } from '../formatos.js';

/** Opciones para @IsUrl: solo links que empiecen con http:// o https:// */
const URL_VALIDA = {
    protocols: ['http', 'https'],
    require_protocol: true,
};

// ---------------------------------------------------------------------
// Las funciones "tipoXxx" son para @Type(): le dicen a class-transformer
// en qué clase convertir el objeto que llega en el JSON, para que
// @ValidateNested pueda validarlo con ese DTO.
// ---------------------------------------------------------------------

/** Para @Type: convierte el texto ISO ("2027-09-17T17:00:00-03:00") en un Date antes de validar */
function tipoFecha() {
    return Date;
}

// =============== NOVIOS ===============

export class NoviosDto {
    @Recortar()
    @IsString({ message: 'El nombre debe ser un texto' })
    @MinLength(2, { message: 'Cada nombre debe tener al menos 2 caracteres' })
    @MaxLength(50, { message: 'Cada nombre puede tener como máximo 50 caracteres' })
    nombre1: string;

    @Recortar()
    @IsString({ message: 'El nombre debe ser un texto' })
    @MinLength(2, { message: 'Cada nombre debe tener al menos 2 caracteres' })
    @MaxLength(50, { message: 'Cada nombre puede tener como máximo 50 caracteres' })
    nombre2: string;
}

export function tipoNovios() {
    return NoviosDto;
}

// =============== EVENTO ===============

export class EventoDto {
    @Type(tipoFecha)
    @IsDate({ message: 'La fecha del evento no es válida' })
    fecha: Date;
}

export function tipoEvento() {
    return EventoDto;
}

// =============== CEREMONIA ===============

export class CeremoniaDto {
    @Recortar()
    @IsOptional()
    @IsString()
    @MaxLength(60, { message: 'El salón puede tener como máximo 60 caracteres' })
    salon?: string;

    @Recortar()
    @IsOptional()
    @IsString()
    @MaxLength(60, { message: 'El barrio puede tener como máximo 60 caracteres' })
    barrio?: string;

    @Recortar()
    @IsOptional()
    @IsString()
    @MaxLength(120, { message: 'La dirección puede tener como máximo 120 caracteres' })
    direccion?: string;

    @Recortar()
    @IsOptional()
    @IsUrl(URL_VALIDA, { message: 'El link del mapa insertado no es válido' })
    @MaxLength(1000)
    mapaEmbedUrl?: string;

    @Recortar()
    @IsOptional()
    @IsUrl(URL_VALIDA, { message: 'El link de Google Maps no es válido' })
    @MaxLength(500)
    mapaLink?: string;
}

export function tipoCeremonia() {
    return CeremoniaDto;
}

// =============== FOTO ===============

export class FotoDto {
    @IsString()
    @IsNotEmpty({ message: 'Falta el identificador de la foto' })
    @MaxLength(200)
    publicId: string;

    @Recortar()
    @IsOptional()
    @IsString()
    @MaxLength(150, { message: 'El texto de la foto puede tener como máximo 150 caracteres' })
    alt?: string;
}

function tipoFoto() {
    return FotoDto;
}

// =============== HISTORIA ===============

export class HistoriaDto {
    @IsArray()
    @ArrayMaxSize(20, { message: 'Nuestra historia puede tener como máximo 20 fotos' })
    @ValidateNested({ each: true })
    @Type(tipoFoto)
    fotos: FotoDto[];
}

export function tipoHistoria() {
    return HistoriaDto;
}

// =============== DRESS CODE ===============

export class DressCodeDto {
    @Recortar()
    @IsOptional()
    @IsString()
    @MaxLength(60, { message: 'El estilo puede tener como máximo 60 caracteres' })
    estilo?: string;

    @IsArray()
    @ArrayMaxSize(10, { message: 'Como máximo 10 fotos de ejemplo para ellas' })
    @ValidateNested({ each: true })
    @Type(tipoFoto)
    ellas: FotoDto[];

    @IsArray()
    @ArrayMaxSize(10, { message: 'Como máximo 10 fotos de ejemplo para ellos' })
    @ValidateNested({ each: true })
    @Type(tipoFoto)
    ellos: FotoDto[];

    // each: true → el @Matches se aplica a cada color de la lista
    @IsArray()
    @ArrayMaxSize(8, { message: 'La paleta puede tener como máximo 8 colores' })
    @Matches(FORMATO_COLOR, { each: true, message: 'Cada color de la paleta debe tener el formato #a1b2c3' })
    paleta: string[];
}

export function tipoDressCode() {
    return DressCodeDto;
}

// =============== TIP ===============

export class TipDto {
    @Recortar()
    @IsString()
    @IsNotEmpty({ message: 'Cada tip necesita un título' })
    @MaxLength(40, { message: 'El título de un tip puede tener como máximo 40 caracteres' })
    titulo: string;

    @Recortar()
    @IsString()
    @IsNotEmpty({ message: 'Cada tip necesita un texto' })
    @MaxLength(300, { message: 'El texto de un tip puede tener como máximo 300 caracteres' })
    texto: string;
}

export function tipoTip() {
    return TipDto;
}

// =============== REGALOS ===============

export class RegalosDto {
    @Recortar()
    @IsOptional()
    @IsString()
    @MaxLength(60, { message: 'El titular puede tener como máximo 60 caracteres' })
    titular?: string;

    @Recortar()
    @IsOptional()
    @IsString()
    @MaxLength(60, { message: 'El banco puede tener como máximo 60 caracteres' })
    banco?: string;

    @Recortar()
    @IsOptional()
    @Matches(FORMATO_CBU, { message: 'El CBU debe tener exactamente 22 dígitos' })
    cbu?: string;

    @Recortar()
    @IsOptional()
    @IsString()
    @MaxLength(20, { message: 'El alias puede tener como máximo 20 caracteres' })
    alias?: string;
}

export function tipoRegalos() {
    return RegalosDto;
}

// =============== ÁLBUM ===============

export class AlbumDto {
    @Recortar()
    @IsOptional()
    @IsUrl(URL_VALIDA, { message: 'El link del álbum no es válido' })
    @MaxLength(500)
    url?: string;
}

export function tipoAlbum() {
    return AlbumDto;
}

// =============== PLAZO DE CONFIRMACIÓN ===============

export class PlazoConfirmacionDto {
    @IsOptional()
    @Type(tipoFecha)
    @IsDate({ message: 'La fecha límite no es válida' })
    fechaLimite?: Date;
}

export function tipoPlazoConfirmacion() {
    return PlazoConfirmacionDto;
}

// =============== RECORDATORIO ===============

export class RecordatorioDto {
    @Recortar()
    @IsString()
    @IsNotEmpty({ message: 'El mensaje de recordatorio no puede estar vacío' })
    @MaxLength(500, { message: 'El mensaje de recordatorio puede tener como máximo 500 caracteres' })
    mensaje: string;
}

export function tipoRecordatorio() {
    return RecordatorioDto;
}

// =============== SECCIONES ===============

export class SeccionesDto {
    @IsBoolean()
    agenda: boolean;

    @IsBoolean()
    cuentaRegresiva: boolean;

    @IsBoolean()
    ceremonia: boolean;

    @IsBoolean()
    historia: boolean;

    @IsBoolean()
    musica: boolean;

    @IsBoolean()
    dressCode: boolean;

    @IsBoolean()
    tips: boolean;

    @IsBoolean()
    regalos: boolean;

    @IsBoolean()
    fotos: boolean;

    @IsBoolean()
    confirmar: boolean;
}

export function tipoSecciones() {
    return SeccionesDto;
}

// =============== COLORES ===============

export class ColoresDto {
    @Matches(FORMATO_COLOR, { message: 'El color de fondo debe tener el formato #a1b2c3' })
    fondo: string;

    @Matches(FORMATO_COLOR, { message: 'El color de texto debe tener el formato #a1b2c3' })
    texto: string;

    @Matches(FORMATO_COLOR, { message: 'El color de acento debe tener el formato #a1b2c3' })
    acento: string;

    @Matches(FORMATO_COLOR, { message: 'El color suave debe tener el formato #a1b2c3' })
    suave: string;
}

export function tipoColores() {
    return ColoresDto;
}