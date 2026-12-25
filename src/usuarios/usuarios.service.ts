import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, isValidObjectId } from 'mongoose';
import bcrypt from 'bcryptjs';
import { Usuario } from './entities/usuario.entity.js';

@Injectable()
export class UsuariosService {
    constructor(
        @InjectModel(Usuario.name) private readonly usuarioModel: Model<Usuario>,
    ) { }

    // Busca por email e incluye la contraseña (para el login)
    async buscarPorEmailConPassword(email: string) {
        return await this.usuarioModel
            .findOne({ email: email.trim().toLowerCase() })
            .select('+password');
    }

    /** Para cambiar la contraseña: hay que comparar con la actual */
    async buscarPorIdConPassword(id: string) {
        if (!isValidObjectId(id)) return null;
        return await this.usuarioModel.findById(id).select('+password');
    }

    async buscarPorId(id: string){
        if(!isValidObjectId(id)) return null;
        return await this.usuarioModel.findById(id);
    }

    /** Guarda la contraseña nueva (hasheada) y quita la obligación de cambiarla */
    async cambiarPassword(id: string, passwordNueva: string) {
        const hash = await bcrypt.hash(passwordNueva, 10);
        await this.usuarioModel.updateOne({ _id: id }, { password: hash, debeCambiarPassword: false });
    }
}