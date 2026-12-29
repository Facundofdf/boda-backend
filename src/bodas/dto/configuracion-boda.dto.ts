import { Type } from 'class-transformer';
import {
    ArrayMaxSize,
    IsArray,
    IsDefined,
    IsOptional,
    IsString,
    MaxLength,
    ValidateNested,
} from 'class-validator';
import { Recortar } from '../../common/decorators/recortar.decorator.js';
import {
    AlbumDto,
    CeremoniaDto,
    ColoresDto,
    DressCodeDto,
    EventoDto,
    HistoriaDto,
    NoviosDto,
    PlazoConfirmacionDto,
    RecordatorioDto,
    RegalosDto,
    SeccionesDto,
    TipDto,
    tipoAlbum,
    tipoCeremonia,
    tipoColores,
    tipoDressCode,
    tipoEvento,
    tipoHistoria,
    tipoNovios,
    tipoPlazoConfirmacion,
    tipoRecordatorio,
    tipoRegalos,
    tipoSecciones,
    tipoTip,
} from './subdocumentos.dto.js';

/**
 * Configuración completa de la invitación (PUT): el panel carga la configuración actual,
 * la persona la edita y se envía ENTERA. Por eso todos los grupos son obligatorios.
 * No incluye slug ni estado: esos solo los cambia el superadmin.
 */
export class ConfiguracionBodaDto {
    @IsDefined()
    @ValidateNested()
    @Type(tipoNovios)
    novios: NoviosDto;

    @IsDefined()
    @ValidateNested()
    @Type(tipoEvento)
    evento: EventoDto;

    @Recortar()
    @IsOptional()
    @IsString()
    @MaxLength(150, { message: 'La frase puede tener como máximo 150 caracteres' })
    frase?: string;

    @IsDefined()
    @ValidateNested()
    @Type(tipoCeremonia)
    ceremonia: CeremoniaDto;

    @IsDefined()
    @ValidateNested()
    @Type(tipoHistoria)
    historia: HistoriaDto;

    @IsDefined()
    @ValidateNested()
    @Type(tipoDressCode)
    dressCode: DressCodeDto;

    @IsArray()
    @ArrayMaxSize(10, { message: 'Como máximo 10 tips' })
    @ValidateNested({ each: true })
    @Type(tipoTip)
    tips: TipDto[];

    @IsDefined()
    @ValidateNested()
    @Type(tipoRegalos)
    regalos: RegalosDto;

    @IsDefined()
    @ValidateNested()
    @Type(tipoAlbum)
    album: AlbumDto;

    @IsDefined()
    @ValidateNested()
    @Type(tipoPlazoConfirmacion)
    confirmacion: PlazoConfirmacionDto;

    @IsDefined()
    @ValidateNested()
    @Type(tipoRecordatorio)
    recordatorio: RecordatorioDto;

    @IsDefined()
    @ValidateNested()
    @Type(tipoSecciones)
    secciones: SeccionesDto;

    @IsDefined()
    @ValidateNested()
    @Type(tipoColores)
    colores: ColoresDto;
}