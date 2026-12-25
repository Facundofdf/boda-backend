import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class CambiarPasswordDto {
    @IsString({ message: 'La contraseña actual debe ser un texto' })
    @IsNotEmpty({ message: 'Ingresá tu contraseña actual' })
    passwordActual: string;

    @IsString({ message: 'La contraseña nueva debe ser un texto' })
    @MinLength(8, { message: 'La contraseña nueva debe tener al menos 8 caracteres' })
    @MaxLength(64, { message: 'La contraseña nueva no puede superar los 64 caracteres' })
    passwordNueva: string;
}