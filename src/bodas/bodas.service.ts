import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { ErrorApi } from '../common/errores/error-api.js';
import { ConfiguracionBodaDto } from './dto/configuracion-boda.dto.js';
import { CrearBodaDto } from './dto/crear-boda.dto.js';
import { Boda, EstadoBoda } from './entities/boda.entity.js';

@Injectable()
export class BodasService {
    constructor(
        @InjectModel(Boda.name) private readonly bodaModel: Model<Boda>
    ) { }

    /** Superadmin: alta de una boda (en borrador, con los valores por defecto que pone Mongoose) */
    async crear(dto: CrearBodaDto) {
        const existe = await this.bodaModel.exists({ slug: dto.slug });
        if (existe) throw this.errorSlugEnUso(dto.slug);

        return await this.guardarNueva(dto);
    }

    /** Invitación pública: solo bodas activas. Sin el mensaje de recordatorio (es interno de los novios) */
    public async buscarActivaPorSlug(slug: string) {
        const boda = await this.bodaModel
            .findOne({ slug: slug.toLocaleLowerCase(), estado: EstadoBoda.ACTIVA })
            .select('-recordatorio');

        if (!boda) {
            throw new ErrorApi(HttpStatus.NOT_FOUND, 'NO_ENCONTRADO', 'Esta invitación no está disponible.');
        }
        return boda;
    }

    /** Gestión: la boda completa (lo usa el GET de los novios y el superadmin) */
    async buscarPorIdOFallar(id: string) {
        const noEncontrada = new ErrorApi(HttpStatus.NOT_FOUND, 'NO_ENCONTRADO', 'No se encontró la boda.');
        if (!isValidObjectId(id)) throw noEncontrada;

        const boda = await this.bodaModel.findById(id);
        if (!boda) throw noEncontrada;
        return boda;
    }

    /** Gestión (PUT): reemplaza toda la configuración. No toca slug ni estado (el DTO no los acepta) */
    private async reemplazarConfiguracion(id: string, dto: ConfiguracionBodaDto) {
        const boda = await this.buscarPorIdOFallar(id);
        boda.set(dto);
        await boda.save();
        return boda;
    }

    // ---------- Ayudantes privados ----------

    /** Crea la boda. Si dos altas con el mismo slug llegan juntas, la segunda choca con el índice único (11000) */
    private async guardarNueva(dto: CrearBodaDto) {
        try {
            return await this.bodaModel.create(dto);
        } catch (error) {
            if ((error as { code?: number }).code === 11000) {
                throw this.errorSlugEnUso(dto.slug);
            }
            throw error;
        }
    }


    private errorSlugEnUso(slug: string) {
        return new ErrorApi(
            HttpStatus.CONFLICT,
            'CONFLICTO',
            `Ya existe una boda con la dirección "${slug}".`);
    }
}