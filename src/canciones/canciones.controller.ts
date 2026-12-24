import { Body, Controller, Post } from '@nestjs/common';
import { CancionesService } from './canciones.service.js';
import { CreateCancionDto } from './dto/cancion.dto.js';
import { LimiteEnvios } from '../common/decorators/limite-envios.decorator.js';
import { LIMITE_CANCIONES } from '../common/limites.js';

@Controller('canciones')
export class CancionesController {
    constructor(private readonly cancionesService: CancionesService) { }

    @Post()
    @LimiteEnvios(LIMITE_CANCIONES)
    async crear(
        @Body() createCancionDto: CreateCancionDto
    ) {
        return await this.cancionesService.crear(createCancionDto);
    }
}