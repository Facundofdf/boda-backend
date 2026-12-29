import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model, Types } from 'mongoose';
import { BodasService } from '../bodas/bodas.service.js';
import { ErrorApi } from '../common/errores/error-api.js';
import { CreateCancionDto } from './dto/cancion.dto.js';
import { Cancion } from './entities/cancion.entity.js';

@Injectable()
export class CancionesService {
    constructor(
        @InjectModel(Cancion.name) private readonly cancionModel: Model<Cancion>,
        private readonly bodasService: BodasService,
    ) { }

    // =====================================================================
    // Ruta pública: POST /bodas/:slug/canciones
    // =====================================================================

    async crear(slug: string, dto: CreateCancionDto) {
        // a) Honeypot: si el campo oculto trae algo, es un bot.
        //    Se responde como si se hubiera guardado (con un id y una fecha), pero no se guarda nada.
        let esUnBot = false;
        if (dto.sitioWeb !== undefined && dto.sitioWeb !== '') {
            esUnBot = true;
        }

        if (esUnBot) {
            const respuestaFalsa = {
                _id: new Types.ObjectId(),
                nombre: dto.nombre,
                cancion: dto.cancion,
                artista: dto.artista,
                link: dto.link,
                createdAt: new Date(),
            };
            return respuestaFalsa;
        }

        // b) La boda: si no existe o no está activa, buscarActivaPorSlug lanza un 404
        const boda = await this.bodasService.buscarActivaPorSlug(slug);

        // c) Si los novios apagaron la sección de música, no se aceptan canciones
        if (boda.secciones.musica === false) {
            throw new ErrorApi(
                HttpStatus.FORBIDDEN,
                'SIN_PERMISO',
                'Esta invitación no está recibiendo canciones.',
            );
        }

        // d) Los datos que se guardan (todo menos el honeypot "sitioWeb"), con la boda a la que pertenecen
        const datos = {
            bodaId: boda._id,
            nombre: dto.nombre,
            cancion: dto.cancion,
            artista: dto.artista,
            link: dto.link,
        };

        const cancionCreada = await this.cancionModel.create(datos);
        return cancionCreada;
    }

    // =====================================================================
    // Gestión (novios y superadmin): siempre dentro de UNA boda
    // =====================================================================

    /** Las canciones de una boda, de la más nueva a la más vieja */
    async listar(bodaId: Types.ObjectId) {
        const filtro = { bodaId: bodaId };

        const consulta = this.cancionModel.find(filtro);
        consulta.sort({ createdAt: -1 }); // -1 = de mayor a menor (las más recientes primero)
        const canciones = await consulta;

        return canciones;
    }

    /** Borra una canción, solo si pertenece a esa boda */
    async eliminar(bodaId: Types.ObjectId, id: string) {
        // Primero el formato: con un id inválido, Mongoose fallaría con un error 500
        if (!isValidObjectId(id)) {
            throw new ErrorApi(HttpStatus.NOT_FOUND, 'NO_ENCONTRADO', 'No se encontró la canción.');
        }

        // Se busca por id Y por boda: así no se puede borrar la canción de otra boda aunque se conozca su id
        const filtro = {
            _id: id,
            bodaId: bodaId,
        };

        // findByIdAndDelete devuelve la canción borrada, o null si no existía
        const cancionBorrada = await this.cancionModel.findByIdAndDelete(filtro);
        if (cancionBorrada === null) {
            throw new ErrorApi(HttpStatus.NOT_FOUND, 'NO_ENCONTRADO', 'No se encontró la canción.');
        }
    }
}