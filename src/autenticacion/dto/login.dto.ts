import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { Recortar } from '../../common/decorators/recortar.decorator.js';

export class LoginDto {
    @Recortar()
    @IsString({ message: 'El nombre de usuario debe ser un texto' })
    @IsNotEmpty({ message: 'Ingresá tu nombre de usuario' })
    @MaxLength(100, {message: 'El nombre de usuario no puede superar los 100 caracteres'})
    usuario: string;

    @IsString({ message: 'La contraseña debe ser un texto' })
    @IsNotEmpty({ message: 'Ingresá tu contraseña' })
    @MaxLength(64, {message: 'La contraseña no puede superar los 64 caracteres'})
    password: string;
}