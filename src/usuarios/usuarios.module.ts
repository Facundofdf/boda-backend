import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Usuario, UsuarioSchema } from './entities/usuario.entity.js';
import { UsuariosService } from './usuarios.service.js';

@Module({
    imports: [MongooseModule.forFeature([{ name: Usuario.name, schema: UsuarioSchema }])],
    providers: [UsuariosService],
    exports: [UsuariosService],
})
export class UsuariosModule { }