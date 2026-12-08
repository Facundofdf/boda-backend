import { Body, Controller, Post } from '@nestjs/common';
import { CancionesService } from './canciones.service.js';
import { CreateCancionDto } from './dto/cancion.dto.js';

@Controller('canciones')
export class CancionesController {
    constructor(private readonly cancionesService: CancionesService) { }

    @Post()
    async crear(
        @Body() createCancionDto: CreateCancionDto
    ) {
        return await this.cancionesService.crear(createCancionDto);
    }
}