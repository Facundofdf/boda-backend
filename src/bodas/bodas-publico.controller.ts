import { Controller, Get, Param } from '@nestjs/common';
import { BodasService } from './bodas.service.js';

@Controller('bodas')
export class BodasPublicoController {
    constructor(private readonly bodasService: BodasService) { }

    @Get(':slug')
    async obtenerPorSlug(@Param('slug') slug: string) {
        return await this.bodasService.buscarActivaPorSlug(slug);
    }
}