import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'


@Schema({ _id: false })
export class Restricciones {
    @Prop({
        default: 0,
        min: 0,
    })
    vegetariano: number;

    @Prop({
        default: 0,
        min: 0,
    })
    vegano: number;

    @Prop({
        default: 0,
        min: 0,
    })
    celiaco: number;

    @Prop({
        default: 0,
        min: 0,
    })
    diabetes: number;

    @Prop({
        default: 0,
        min: 0,
    })
    alergias: number;
}

export const RestriccionesSchema = SchemaFactory.createForClass(Restricciones);

@Schema({ 
    timestamps: true,
    versionKey: false,
    collection: 'confirmaciones'    
})
export class Confirmacion {
    @Prop({
        required: true,
        minLength: 2,
        maxLength: 50,
        trim: true
    })
    nombre: string;

    @Prop({
        maxLength: 60,
        trim: true
    })
    apellidoOGrupo?: string;

    @Prop({
        required: true,
        match: /^549\d{10}$/
    })
    telefono: string;

    @Prop({
        required: true,
    })
    nombreNormalizado: string;

    @Prop({
        required: true
    })
    asiste: boolean;

    @Prop({
        default: 0,
        min: 0,
        max: 10,
    })
    cantidadPersonas: number;

    @Prop({
        type: RestriccionesSchema,
        default: () => ({})
    })
    restricciones: Restricciones;

    @Prop({
        maxLength: 200,
        trim: true,
    })
    detalleAlergias?: string;

    @Prop({
        maxLength: 500,
        trim: true,
    })
    mensaje?: string;
}

export const ConfirmacionSchema = SchemaFactory.createForClass(Confirmacion);

ConfirmacionSchema.index({ nombreNormalizado: 1, telefono: 1}, { unique: true});

ConfirmacionSchema.set('toJSON', {
    transform: (_documento, resultado) => {
    const { nombreNormalizado: _interno, ...publico } = resultado;
    return publico;
    }
});