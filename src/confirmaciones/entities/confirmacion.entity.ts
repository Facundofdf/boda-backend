import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';

// ---------- Subdocumento: cuántas personas del grupo tienen cada restricción ----------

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

/** Valor inicial de las restricciones: un objeto vacío (Mongoose completa cada contador con su default: 0) */
function restriccionesVacias() {
    return {};
}

// ---------- Documento principal ----------

@Schema({
    timestamps: true,
    versionKey: false,
    collection: 'confirmaciones',
})
export class Confirmacion {
    @Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'Boda',
        required: true,
    })
    bodaId: Types.ObjectId;

    @Prop({
        required: true,
        minLength: 2,
        maxLength: 50,
        trim: true,
    })
    nombre: string;

    @Prop({
        maxLength: 60,
        trim: true,
    })
    apellidoOGrupo?: string;

    // Ya llega normalizado desde el DTO: 549 + 10 dígitos
    @Prop({
        required: true,
        match: /^549\d{10}$/,
    })
    telefono: string;

    // Uso interno: para detectar duplicados. No se devuelve en las respuestas (ver quitarNombreNormalizado)
    @Prop({
        required: true,
    })
    nombreNormalizado: string;

    @Prop({
        required: true,
    })
    asiste: boolean;

    @Prop({
        default: 0,
        min: 0,
        max: 10,
    })
    cantidadPersonas: number;

    // Es una función (y no un {} directo) para que cada confirmación tenga SU propio objeto
    @Prop({
        type: RestriccionesSchema,
        default: restriccionesVacias,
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

// Red de seguridad: en una MISMA boda, Mongo nunca guarda dos confirmaciones con el mismo nombre + teléfono.
// Como bodaId va primero, este índice también sirve para buscar rápido todas las confirmaciones de una boda.
ConfirmacionSchema.index(
    { bodaId: 1, nombreNormalizado: 1, telefono: 1 },
    { unique: true },
);

/**
 * Se ejecuta cada vez que una confirmación se convierte en JSON (por ejemplo, al responder).
 * Arma una copia de los datos SIN el campo interno nombreNormalizado.
 */
function quitarNombreNormalizado(_documento: unknown, resultado: object) {
    const copia: Record<string, unknown> = {};
    Object.assign(copia, resultado); // copia todos los campos
    delete copia.nombreNormalizado; // y le saca el campo interno
    return copia;
}

ConfirmacionSchema.set('toJSON', {
    transform: quitarNombreNormalizado,
});