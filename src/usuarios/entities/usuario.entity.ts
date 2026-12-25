import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import mongoose from 'mongoose';

export enum Rol {
    SUPERADMIN = 'superadmin',
    NOVIOS = 'novios',
}

@Schema({ 
    timestamps: true,
    versionKey: false,
    collection: 'usuarios'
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

    @Prop({ 
        required: true, 
        select: false 
    })
    password: string;

    @Prop({ 
        required: true 
    })
    nombre: string;

    @Prop({ 
        enum: Rol,
        required: true,
        default: Rol.NOVIOS,
    })
    rol: Rol;

    @Prop({
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Boda',
        required: function (this: Usuario): boolean {
            return this.rol === Rol.NOVIOS;
        }
    })
    bodaId?: mongoose.Types.ObjectId;

    @Prop({
        default: true
    })
    activo: boolean;

    @Prop({
        default: false
    })
    debeCambiarPassword: boolean;
}

export const UsuarioSchema = SchemaFactory.createForClass(Usuario);

UsuarioSchema.set('toJSON', {
    transform: (_documento, resultado) => {
        const { password: _password, ...publico} = resultado;
        return publico;
    },
});