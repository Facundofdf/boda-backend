import { Body, Controller, Get, Param, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../common/guards/auth.guard.js';
import { AccesoBodaGuard } from '../common/guards/acceso-boda.guard.js';
import { BodasService } from './bodas.service.js';
import { ConfiguracionBodaDto } from './dto/configuracion-boda.dto.js';

@UseGuards(AuthGuard, AccesoBodaGuard)
@Controller('gestion/bodas')
export class BodasGestionController {
    constructor(private readonly bodasService: BodasService) { }

    @Get(':bodaId')
    async obtenerBodaId(@Param('bodaId') bodaId: string) {
        return await this.bodasService.buscarPorIdOFallar(bodaId);
    }

    @Put(':bodaId')
    async modificarBoda(
        @Param('bodaId') bodaId: string,
        @Body() dto: ConfiguracionBodaDto,
    ) {
        return await this.bodasService.reemplazarConfiguracion(bodaId, dto);
    }
}