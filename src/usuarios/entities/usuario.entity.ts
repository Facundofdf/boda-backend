import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';

export enum Rol {
    SUPERADMIN = 'superadmin',
    NOVIOS = 'novios',
}

@Schema({
    timestamps: true,
    versionKey: false,
    collection: 'usuarios',
})
export class Usuario {
    @Prop({
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        minLength: 6,
        maxLength: 100,
    })
    email: string;

    // select: false → por defecto, las consultas NO traen la contraseña
    @Prop({
        required: true,
        select: false,
    })
    password: string;

    @Prop({
        required: true,
        trim: true,
        maxLength: 100,
    })
    nombre: string;

    @Prop({
        enum: Rol,
        required: true,
        default: Rol.NOVIOS,
    })
    rol: Rol;

    // Obligatorio solo para los novios. Adentro de la función, "this" es el usuario que se está guardando
    @Prop({
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Boda',
        required: function (this: Usuario): boolean {
            return this.rol === Rol.NOVIOS;
        },
    })
    bodaId?: mongoose.Types.ObjectId;

    @Prop({
        default: true,
    })
    activo: boolean;

    @Prop({
        default: false,
    })
    debeCambiarPassword: boolean;
}

export const UsuarioSchema = SchemaFactory.createForClass(Usuario);

/**
 * Se ejecuta cada vez que un usuario se convierte en JSON (por ejemplo, al responder).
 * Arma una copia de los datos SIN la contraseña.
 */
function quitarPassword(_documento: unknown, resultado: object) {
    const copia: Record<string, unknown> = {};
    Object.assign(copia, resultado); // copia todos los campos
    delete copia.password; // y le saca la contraseña
    return copia;
}

UsuarioSchema.set('toJSON', {
    transform: quitarPassword,
});