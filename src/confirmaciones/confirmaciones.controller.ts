import { Body, Controller, HttpStatus, Post, Res } from '@nestjs/common';
import { LimiteEnvios } from '../common/decorators/limite-envios.decorator.js';
import { LIMITE_FORMULARIOS } from '../common/limites.js';
import { ConfirmacionesService } from './confirmaciones.service.js';
import { CreateConfirmacionDto } from './dto/crear-confirmacion.dto.js';
import type { Response } from 'express';

@Controller('confirmaciones')
export class ConfirmacionesController {
    constructor(private readonly confirmacionesService: ConfirmacionesService) { }

    @Post()
    @LimiteEnvios(LIMITE_FORMULARIOS)
    async crear(
        @Body() createConfirmacionDto: CreateConfirmacionDto,
        @Res({ passthrough: true }) res: Response,
    ) {
        const resultado = await this.confirmacionesService.crear(createConfirmacionDto);
        
        res.status(resultado.accion === 'actualizada' ? HttpStatus.OK : HttpStatus.CREATED);
        return resultado;
    }
}