import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Put, UseGuards } from '@nestjs/common';
import { Types } from 'mongoose';
import { BodasService } from '../bodas/bodas.service.js';
import { CancionesService } from '../canciones/canciones.service.js';
import { AccesoBodaGuard } from '../common/guards/acceso-boda.guard.js';
import { AuthGuard } from '../common/guards/auth.guard.js';
import { ConfirmacionesService } from '../confirmaciones/confirmaciones.service.js';
import { CreateConfirmacionDto } from '../confirmaciones/dto/crear-confirmacion.dto.js';
import { GestionService } from './gestion.service.js';

/**
 * Panel de gestión de UNA boda: confirmaciones, canciones y resumen.
 * - AuthGuard: hay que estar logueado.
 * - AccesoBodaGuard: los novios solo entran a SU boda; el superadmin, a todas.
 */
@UseGuards(AuthGuard, AccesoBodaGuard)
@Controller('gestion/bodas/:bodaId')
export class GestionController {
    constructor(
        private readonly bodasService: BodasService,
        private readonly confirmacionesService: ConfirmacionesService,
        private readonly cancionesService: CancionesService,
        private readonly gestionService: GestionService,
    ) { }

    // ---------- Confirmaciones ----------

    @Get('confirmaciones')
    async listarConfirmaciones(@Param('bodaId') bodaId: string) {
        const idDeBoda = await this.verificarBoda(bodaId);
        const confirmaciones = await this.confirmacionesService.listar(idDeBoda);
        return confirmaciones;
    }

    @Post('confirmaciones')
    async crearConfirmacion(
        @Param('bodaId') bodaId: string,
        @Body() dto: CreateConfirmacionDto,
    ) {
        const idDeBoda = await this.verificarBoda(bodaId);
        const confirmacion = await this.confirmacionesService.crearAdmin(idDeBoda, dto);
        return confirmacion;
    }

    @Put('confirmaciones/:id')
    async reemplazarConfirmacion(
        @Param('bodaId') bodaId: string,
        @Param('id') id: string,
        @Body() dto: CreateConfirmacionDto,
    ) {
        const idDeBoda = await this.verificarBoda(bodaId);
        const confirmacion = await this.confirmacionesService.reemplazarAdmin(idDeBoda, id, dto);
        return confirmacion;
    }

    @Delete('confirmaciones/:id')
    @HttpCode(HttpStatus.NO_CONTENT)
    async eliminarConfirmacion(
        @Param('bodaId') bodaId: string,
        @Param('id') id: string,
    ) {
        const idDeBoda = await this.verificarBoda(bodaId);
        await this.confirmacionesService.eliminar(idDeBoda, id);
    }

    // ---------- Canciones ----------

    @Get('canciones')
    async listarCanciones(@Param('bodaId') bodaId: string) {
        const idDeBoda = await this.verificarBoda(bodaId);
        const canciones = await this.cancionesService.listar(idDeBoda);
        return canciones;
    }

    @Delete('canciones/:id')
    @HttpCode(HttpStatus.NO_CONTENT)
    async eliminarCancion(
        @Param('bodaId') bodaId: string,
        @Param('id') id: string,
    ) {
        const idDeBoda = await this.verificarBoda(bodaId);
        await this.cancionesService.eliminar(idDeBoda, id);
    }

    // ---------- Resumen ----------

    @Get('resumen')
    async resumen(@Param('bodaId') bodaId: string) {
        const idDeBoda = await this.verificarBoda(bodaId);
        const resumen = await this.gestionService.resumen(idDeBoda);
        return resumen;
    }

    // ---------- Ayudante privado ----------

    /**
     * Comprueba que la boda exista (si no, buscarPorIdOFallar lanza un 404, también con un id mal formado)
     * y devuelve su _id ya convertido en ObjectId, que es lo que esperan los services.
     */
    private async verificarBoda(bodaId: string): Promise<Types.ObjectId> {
        const boda = await this.bodasService.buscarPorIdOFallar(bodaId);
        return boda._id;
    }
}