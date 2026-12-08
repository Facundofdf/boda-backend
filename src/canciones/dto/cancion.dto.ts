import { IsNotEmpty, IsOptional, IsString, IsUrl, MaxLength, MinLength } from 'class-validator';
import { Recortar } from '../../common/decorators/recortar.decorator.js';

export class CreateCancionDto {
    @Recortar()
    @IsString({ message: 'El nombre debe ser un texto' })
    @IsNotEmpty({ message: 'El nombre es obligatorio' })
    @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres' })
    @MaxLength(50, { message: 'El nombre no puede superar los 50 caracteres' })
    nombre: string;

    @Recortar()
    @IsString({ message: 'La canción debe ser un texto' })
    @IsNotEmpty({ message: 'La canción es obligatoria' })
    @MaxLength(100, { message: 'La canción no puede superar los 100 caracteres' })
    cancion: string;

    @Recortar()
    @IsString({ message: 'El artista debe ser un texto' })
    @IsNotEmpty({ message: 'El artista es obligatorio' })
    @MaxLength(100, { message: 'El artista no puede superar los 100 caracteres' })
    artista: string;

    @Recortar()
    @IsOptional()
    @IsString({ message: 'El link debe ser un texto' })
    @IsUrl(
        { protocols: ['http', 'https'], require_protocol: true},
        { message: 'El link debe ser una direccion web válida (https://...)'},
    )
    @MaxLength(300, { message: 'El link no puede superar los 300 caracteres' })
    link?: string;

    @Recortar()
    @IsOptional()
    @IsString()
    sitioWeb?: string;
}