import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { Cancion } from './entities/cancion.entity.js';
import { CreateCancionDto } from './dto/cancion.dto.js';
import { ErrorApi } from '../common/errores/error-api.js';

@Injectable()
export class CancionesService {
    constructor(
        @InjectModel(Cancion.name) private readonly cancionModel: Model<Cancion>,
    ) { }

    async crear(createCancionDto: CreateCancionDto) {
        // Separo el honeypot del resto
        const { sitioWeb, ...datos } = createCancionDto;

        //Si el campo oculto trae algo, es un bot
        if (sitioWeb) {
            return { ...datos, createdAt: new Date() };
        }

        return await this.cancionModel.create(datos);
    }

    async listar() {
        return await this.cancionModel.find().sort({ createdAt: -1 });
    }

    async eliminar(id: string) {
        if (!isValidObjectId(id)) {
            throw new ErrorApi(HttpStatus.NOT_FOUND, 'NO_ENCONTRADO', 'No se encontró la canción.');
        }
        
        const cancion = await this.cancionModel.findByIdAndDelete(id);
        if(!cancion) {
            throw new ErrorApi(HttpStatus.NOT_FOUND, 'NO_ENCONTRADO', 'No se encontró la canción.');
        }
    }
}