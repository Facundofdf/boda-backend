import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../common/guards/auth.guard.js';
import { ConfirmacionesService } from '../confirmaciones/confirmaciones.service.js';
import { CancionesService } from '../canciones/canciones.service.js';
import { AdminService } from './admin.service.js';
import { CreateConfirmacionDto } from '../confirmaciones/dto/crear-confirmacion.dto.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Rol } from '../usuarios/entities/usuario.entity.js';

@UseGuards(AuthGuard, RolesGuard)
@Roles([Rol.SUPERADMIN])
@Controller('admin')
export class AdminController {
    constructor(
            private readonly confirmacionesService: ConfirmacionesService,
            private readonly cancionesService: CancionesService,
            private readonly adminService: AdminService,
        ) { }

    @Get('confirmaciones')
    async listarConfirmaciones() {
        return await this.confirmacionesService.listar();
    }

    @Get('canciones')
    async listarCanciones() {
        return await this.cancionesService.listar();
    }

    @Get('resumen')
    async listarResumen() {
        return await this.adminService.resumen();
    }

    @Post('confirmaciones')
    async crearAdmin(
        @Body() dto: CreateConfirmacionDto
    ) {
        return await this.confirmacionesService.crearAdmin(dto);
    }

    @Put('confirmaciones/:id')
    async reemplazarAdmin(
        @Param('id') id: string,
        @Body() dto: CreateConfirmacionDto
    ) {
        return await this.confirmacionesService.reemplazarAdmin(id, dto);
    }

    @Delete('confirmaciones/:id')
    @HttpCode(HttpStatus.NO_CONTENT)
    async eliminarConfirmacion(@Param('id') id: string,) {
        await this.confirmacionesService.eliminar(id);
    }

    @Delete('canciones/:id')
    @HttpCode(HttpStatus.NO_CONTENT)
    async eliminarCanciones(@Param('id') id: string,) {
        await this.cancionesService.eliminar(id);
    }
}