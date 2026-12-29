import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model, Types } from 'mongoose';
import { ErrorApi } from '../common/errores/error-api.js';
import { CreateCancionDto } from './dto/cancion.dto.js';
import { Cancion } from './entities/cancion.entity.js';

@Injectable()
export class CancionesService {
    constructor(
        @InjectModel(Cancion.name) private readonly cancionModel: Model<Cancion>,
    ) { }

    async crear(dto: CreateCancionDto) {
        // Los datos que se guardan (todo menos el honeypot "sitioWeb")
        const datos = {
            nombre: dto.nombre,
            cancion: dto.cancion,
            artista: dto.artista,
            link: dto.link,
        };

        // Honeypot: si el campo oculto trae algo, es un bot.
        // Se responde como si se hubiera guardado (con un id y una fecha), pero no se guarda nada.
        if (dto.sitioWeb !== undefined) {
            const respuestaFalsa = {
                _id: new Types.ObjectId(),
                nombre: datos.nombre,
                cancion: datos.cancion,
                artista: datos.artista,
                link: datos.link,
                createdAt: new Date(),
            };
            return respuestaFalsa;
        }

        const cancionCreada = await this.cancionModel.create(datos);
        return cancionCreada;
    }

    /** Todas las canciones, de la más nueva a la más vieja */
    async listar() {
        const consulta = this.cancionModel.find();
        consulta.sort({ createdAt: -1 }); // -1 = de mayor a menor (las más recientes primero)
        const canciones = await consulta;

        return canciones;
    }

    async eliminar(id: string) {
        // Primero el formato: con un id inválido, Mongoose fallaría con un error 500
        if (!isValidObjectId(id)) {
            throw new ErrorApi(HttpStatus.NOT_FOUND, 'NO_ENCONTRADO', 'No se encontró la canción.');
        }

        // findByIdAndDelete devuelve la canción borrada, o null si no existía
        const cancionBorrada = await this.cancionModel.findByIdAndDelete(id);
        if (cancionBorrada === null) {
            throw new ErrorApi(HttpStatus.NOT_FOUND, 'NO_ENCONTRADO', 'No se encontró la canción.');
        }
    }
}