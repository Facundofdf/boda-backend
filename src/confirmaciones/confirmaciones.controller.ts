import { Body, Controller, HttpStatus, Param, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { LimiteEnvios } from '../common/decorators/limite-envios.decorator.js';
import { LIMITE_FORMULARIOS } from '../common/limites.js';
import { ConfirmacionesService } from './confirmaciones.service.js';
import { CreateConfirmacionDto } from './dto/crear-confirmacion.dto.js';

/** Ruta pública: los invitados confirman asistencia a UNA boda (la del slug) */
@Controller('bodas/:slug/confirmaciones')
export class ConfirmacionesController {
    constructor(private readonly confirmacionesService: ConfirmacionesService) { }

    @Post()
    @LimiteEnvios(LIMITE_FORMULARIOS)
    async crear(
        @Param('slug') slug: string,
        @Body() dto: CreateConfirmacionDto,
        // passthrough: true → usamos res solo para cambiar el estado; Nest sigue armando la respuesta
        @Res({ passthrough: true }) res: Response,
    ) {
        const resultado = await this.confirmacionesService.crear(slug, dto);

        // 201 si se creó una nueva, 200 si se actualizó una existente
        if (resultado.accion === 'actualizada') {
            res.status(HttpStatus.OK);
        } else {
            res.status(HttpStatus.CREATED);
        }

        return resultado;
    }
}