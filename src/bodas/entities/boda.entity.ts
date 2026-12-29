import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import {
    COLORES_POR_DEFECTO,
    MENSAJE_RECORDATORIO_POR_DEFECTO,
    PALETA_POR_DEFECTO,
    TIPS_POR_DEFECTO,
} from '../valores-por-defecto.js';
import { FORMATO_CBU, FORMATO_COLOR, FORMATO_SLUG } from '../formatos.js';

export enum EstadoBoda {
    BORRADOR = 'borrador',
    ACTIVA = 'activa',
    SUSPENDIDA = 'suspendida',
    FINALIZADA = 'finalizada',
}

// =====================================================================
// Funciones para los "default"
// Se usan funciones (y no un valor directo) para que cada boda reciba
// SUS PROPIOS objetos y listas, y no compartan el mismo con otras bodas.
// =====================================================================

/** Un subdocumento vacío: Mongoose le aplica los default de adentro (ej. todas las secciones en true) */
function objetoVacio() {
    return {};
}

/** Una lista vacía (para las fotos) */
function listaVacia() {
    return [];
}

/** Una copia de la paleta genérica */
function copiarPaletaPorDefecto() {
    const paleta: string[] = [];
    for (const color of PALETA_POR_DEFECTO) {
        paleta.push(color);
    }
    return paleta;
}

/** Una copia de los tips genéricos (tip por tip) */
function copiarTipsPorDefecto() {
    const tips: { titulo: string; texto: string }[] = [];
    for (const tip of TIPS_POR_DEFECTO) {
        const copia = {
            titulo: tip.titulo,
            texto: tip.texto,
        };
        tips.push(copia);
    }
    return tips;
}

// =============== NOVIOS ===============

@Schema({ _id: false })
export class Novios {
    @Prop({ required: true, minLength: 2, maxLength: 50, trim: true })
    nombre1: string;

    @Prop({ required: true, minLength: 2, maxLength: 50, trim: true })
    nombre2: string;
}
export const NoviosSchema = SchemaFactory.createForClass(Novios);

// =============== EVENTO ===============

@Schema({ _id: false })
export class Evento {
    @Prop({ required: true })
    fecha: Date; // día y hora de la ceremonia
}
export const EventoSchema = SchemaFactory.createForClass(Evento);

// =============== CEREMONIA ===============
// Los máximos son los mismos que en el DTO (CeremoniaDto)

@Schema({ _id: false })
export class Ceremonia {
    @Prop({ maxLength: 60, trim: true })
    salon?: string;

    @Prop({ maxLength: 60, trim: true })
    barrio?: string;

    @Prop({ maxLength: 120, trim: true })
    direccion?: string;

    @Prop({ maxLength: 1000, trim: true })
    mapaEmbedUrl?: string;

    @Prop({ maxLength: 500, trim: true })
    mapaLink?: string;
}
export const CeremoniaSchema = SchemaFactory.createForClass(Ceremonia);

// =============== FOTO ===============

@Schema({ _id: false })
export class Foto {
    @Prop({ required: true, trim: true })
    publicId: string; // id de la imagen en Cloudinary

    @Prop({ maxLength: 150, trim: true })
    alt?: string; // texto alternativo (opcional)
}
export const FotoSchema = SchemaFactory.createForClass(Foto);

// =============== HISTORIA ===============

@Schema({ _id: false })
export class Historia {
    @Prop({ type: [FotoSchema], default: listaVacia })
    fotos: Foto[];
}
export const HistoriaSchema = SchemaFactory.createForClass(Historia);

// =============== DRESS CODE ===============

@Schema({ _id: false })
export class DressCode {
    @Prop({ maxLength: 60, trim: true })
    estilo?: string;

    @Prop({ type: [FotoSchema], default: listaVacia })
    ellas: Foto[];

    @Prop({ type: [FotoSchema], default: listaVacia })
    ellos: Foto[];

    @Prop({ type: [String], default: copiarPaletaPorDefecto })
    paleta: string[];
}
export const DressCodeSchema = SchemaFactory.createForClass(DressCode);

// =============== TIP ===============

@Schema({ _id: false })
export class Tip {
    @Prop({ required: true, maxLength: 40, trim: true })
    titulo: string;

    @Prop({ required: true, maxLength: 300, trim: true })
    texto: string;
}
export const TipSchema = SchemaFactory.createForClass(Tip);

// =============== REGALOS ===============

@Schema({ _id: false })
export class Regalos {
    @Prop({ maxLength: 60, trim: true })
    titular?: string;

    @Prop({ maxLength: 60, trim: true })
    banco?: string;

    @Prop({ match: FORMATO_CBU })
    cbu?: string;

    @Prop({ maxLength: 20, trim: true })
    alias?: string;
}
export const RegalosSchema = SchemaFactory.createForClass(Regalos);

// =============== ÁLBUM ===============

@Schema({ _id: false })
export class Album {
    @Prop({ maxLength: 500, trim: true })
    url?: string; // de acá sale el QR y el botón "Abrir enlace"
}
export const AlbumSchema = SchemaFactory.createForClass(Album);

// =============== PLAZO DE CONFIRMACIÓN ===============

@Schema({ _id: false })
export class PlazoConfirmacion {
    @Prop()
    fechaLimite?: Date; // sin fecha, se puede confirmar sin límite
}
export const PlazoConfirmacionSchema = SchemaFactory.createForClass(PlazoConfirmacion);

// =============== RECORDATORIO ===============

@Schema({ _id: false })
export class Recordatorio {
    @Prop({ maxLength: 500, trim: true, default: MENSAJE_RECORDATORIO_POR_DEFECTO })
    mensaje: string; // mensaje de WhatsApp que los novios mandan una semana antes
}
export const RecordatorioSchema = SchemaFactory.createForClass(Recordatorio);

// =============== SECCIONES ===============

@Schema({ _id: false })
export class Secciones {
    @Prop({ default: true })
    agenda: boolean;

    @Prop({ default: true })
    cuentaRegresiva: boolean;

    @Prop({ default: true })
    ceremonia: boolean;

    @Prop({ default: true })
    historia: boolean;

    @Prop({ default: true })
    musica: boolean;

    @Prop({ default: true })
    dressCode: boolean;

    @Prop({ default: true })
    tips: boolean;

    @Prop({ default: true })
    regalos: boolean;

    @Prop({ default: true })
    fotos: boolean;

    @Prop({ default: true })
    confirmar: boolean;
}
export const SeccionesSchema = SchemaFactory.createForClass(Secciones);

// =============== COLORES ===============

@Schema({ _id: false })
export class Colores {
    @Prop({ match: FORMATO_COLOR, default: COLORES_POR_DEFECTO.fondo })
    fondo: string;

    @Prop({ match: FORMATO_COLOR, default: COLORES_POR_DEFECTO.texto })
    texto: string;

    @Prop({ match: FORMATO_COLOR, default: COLORES_POR_DEFECTO.acento })
    acento: string;

    @Prop({ match: FORMATO_COLOR, default: COLORES_POR_DEFECTO.suave })
    suave: string;
}
export const ColoresSchema = SchemaFactory.createForClass(Colores);

// =============== BODA (la clase principal) ===============

@Schema({ timestamps: true, versionKey: false, collection: 'bodas' })
export class Boda {
    // Dirección de la invitación: /solange-y-santiago (minúsculas, números y guiones)
    @Prop({
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        minLength: 3,
        maxLength: 60,
        match: FORMATO_SLUG,
    })
    slug: string;

    @Prop({ enum: EstadoBoda, default: EstadoBoda.BORRADOR })
    estado: EstadoBoda;

    // Lo propio de la pareja: obligatorio desde el alta
    @Prop({ type: NoviosSchema, required: true })
    novios: Novios;

    @Prop({ type: EventoSchema, required: true })
    evento: Evento;

    @Prop({ maxLength: 150, trim: true })
    frase?: string;

    // El resto arranca vacío o con lo genérico
    @Prop({ type: CeremoniaSchema, default: objetoVacio })
    ceremonia: Ceremonia;

    @Prop({ type: HistoriaSchema, default: objetoVacio })
    historia: Historia;

    @Prop({ type: DressCodeSchema, default: objetoVacio })
    dressCode: DressCode;

    @Prop({ type: [TipSchema], default: copiarTipsPorDefecto })
    tips: Tip[];

    @Prop({ type: RegalosSchema, default: objetoVacio })
    regalos: Regalos;

    @Prop({ type: AlbumSchema, default: objetoVacio })
    album: Album;

    @Prop({ type: PlazoConfirmacionSchema, default: objetoVacio })
    confirmacion: PlazoConfirmacion;

    @Prop({ type: RecordatorioSchema, default: objetoVacio })
    recordatorio: Recordatorio;

    @Prop({ type: SeccionesSchema, default: objetoVacio })
    secciones: Secciones;

    @Prop({ type: ColoresSchema, default: objetoVacio })
    colores: Colores;
}

export const BodaSchema = SchemaFactory.createForClass(Boda);