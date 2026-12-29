import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../common/guards/auth.guard.js';
import { BodasService } from './bodas.service.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { Rol } from '../usuarios/entities/usuario.entity.js';
import { CrearBodaDto } from './dto/crear-boda.dto.js';

@UseGuards(AuthGuard, RolesGuard)
@Roles([Rol.SUPERADMIN])
@Controller('superadmin/bodas')
export class BodasSuperadminController {
    constructor(private readonly bodasService: BodasService) { }

    @Post()
    async crearBoda( @Body() dto: CrearBodaDto ) {
        return await this.bodasService.crear(dto);
    }
}