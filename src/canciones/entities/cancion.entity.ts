import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'

@Schema({ 
    timestamps: {createdAt: true, updatedAt: false},
    versionKey: false,
    collection: 'canciones'    
})
export class Cancion {
    @Prop({
        required: true,
        minLength: 2,
        maxLength: 50,
        trim: true
    })
    nombre: string;

    @Prop({
        required: true,
        minLength: 1,
        maxLength: 100,
        trim: true
    })
    cancion: string;

    @Prop({
        required: true,
        minLength: 1,
        maxLength: 100,
        trim: true
    })
    artista: string;

    @Prop({
        maxLength: 300,
        trim: true
    })
    link?: string;
}

export const CancionSchema = SchemaFactory.createForClass(Cancion);