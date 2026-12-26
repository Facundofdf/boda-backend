import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsDefined, IsOptional, IsString, MaxLength, ValidateNested } from 'class-validator';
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
} from './subdocumentos.dto.js';

/**
 * Configuración completa de la invitación (PUT): el panel carga la configuración actual,
 * la persona la edita y se envía ENTERA. Por eso todos los grupos son obligatorios.
 * No incluye slug ni estado: esos solo los cambia el superadmin.
 */
export class ConfiguracionBodaDto {
    @IsDefined()
    @ValidateNested()
    @Type(() => NoviosDto)
    novios: NoviosDto;

    @IsDefined()
    @ValidateNested()
    @Type(() => EventoDto)
    evento: EventoDto;

    @Recortar()
    @IsOptional()
    @IsString()
    @MaxLength(150, { message: 'La frase puede tener como máximo 150 caracteres' })
    frase?: string;

    @IsDefined()
    @ValidateNested()
    @Type(() => CeremoniaDto)
    ceremonia: CeremoniaDto;

    @IsDefined()
    @ValidateNested()
    @Type(() => HistoriaDto)
    historia: HistoriaDto;

    @IsDefined()
    @ValidateNested()
    @Type(() => DressCodeDto)
    dressCode: DressCodeDto;

    @IsArray()
    @ArrayMaxSize(10, { message: 'Como máximo 10 tips' })
    @ValidateNested({ each: true })
    @Type(() => TipDto)
    tips: TipDto[];

    @IsDefined()
    @ValidateNested()
    @Type(() => RegalosDto)
    regalos: RegalosDto;

    @IsDefined()
    @ValidateNested()
    @Type(() => AlbumDto)
    album: AlbumDto;

    @IsDefined()
    @ValidateNested()
    @Type(() => PlazoConfirmacionDto)
    confirmacion: PlazoConfirmacionDto;

    @IsDefined()
    @ValidateNested()
    @Type(() => RecordatorioDto)
    recordatorio: RecordatorioDto;

    @IsDefined()
    @ValidateNested()
    @Type(() => SeccionesDto)
    secciones: SeccionesDto;

    @IsDefined()
    @ValidateNested()
    @Type(() => ColoresDto)
    colores: ColoresDto;
}