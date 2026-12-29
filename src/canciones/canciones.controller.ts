import { Body, Controller, Param, Post } from '@nestjs/common';
import { LimiteEnvios } from '../common/decorators/limite-envios.decorator.js';
import { LIMITE_CANCIONES } from '../common/limites.js';
import { CancionesService } from './canciones.service.js';
import { CreateCancionDto } from './dto/cancion.dto.js';

/** Ruta pública: los invitados sugieren canciones para UNA boda (la del slug) */
@Controller('bodas/:slug/canciones')
export class CancionesController {
    constructor(private readonly cancionesService: CancionesService) { }

    @Post()
    @LimiteEnvios(LIMITE_CANCIONES)
    async crear(
        @Param('slug') slug: string,
        @Body() dto: CreateCancionDto
    ) {
        const canciones = await this.cancionesService.crear(slug, dto);
        return canciones;
    }
}