import { Body, Controller, Post } from '@nestjs/common';
import { CancionesService } from './canciones.service.js';
import { CreateCancionDto } from './dto/cancion.dto.js';
import { Throttle } from '@nestjs/throttler';
import { LIMITE_CANCIONES } from '../common/limites.js';

@Controller('canciones')
export class CancionesController {
    constructor(private readonly cancionesService: CancionesService) { }

    @Post()
    @Throttle(LIMITE_CANCIONES)
    async crear(
        @Body() createCancionDto: CreateCancionDto
    ) {
        return await this.cancionesService.crear(createCancionDto);
    }
}