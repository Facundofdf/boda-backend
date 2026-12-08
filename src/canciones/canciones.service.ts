import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Cancion } from './entities/cancion.entity.js';
import { CreateCancionDto } from './dto/cancion.dto.js'; 

@Injectable()
export class CancionesService {
    constructor(
        @InjectModel(Cancion.name) private readonly cancionModel: Model<Cancion>,
    ) { }

    async crear(createCancionDto: CreateCancionDto) {
        // Separo el honeypot del resto
        const { sitioWeb, ...datos } = createCancionDto;

        //Si el campo oculto trae algo, es un bot
        if(sitioWeb){
            return { ...datos, createdAt: new Date() };
        }

        return await this.cancionModel.create(datos);
    }
}