import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { Recortar } from '../../common/decorators/recortar.decorator.js';

export class LoginDto {
    @Recortar()
    @IsEmail({}, { message: 'Ingresá un email válido'})
    @MaxLength(100, {message: 'El email no puede superar los 100 caracteres'})
    email: string;

    @IsString({ message: 'La contraseña debe ser un texto' })
    @IsNotEmpty({ message: 'Ingresá tu contraseña' })
    @MaxLength(64, {message: 'La contraseña no puede superar los 64 caracteres'})
    password: string;
}