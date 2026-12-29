import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import bcrypt from 'bcryptjs';
import { isValidObjectId, Model } from 'mongoose';
import { Usuario } from './entities/usuario.entity.js';

@Injectable()
export class UsuariosService {
    constructor(
        @InjectModel(Usuario.name) private readonly usuarioModel: Model<Usuario>,
    ) { }

    /** Para el login: busca por email e incluye la contraseña (que por defecto no se trae) */
    async buscarPorEmailConPassword(email: string) {
        const emailNormalizado = email.trim().toLowerCase();

        // 1. Se arma la consulta
        const consulta = this.usuarioModel.findOne({ email: emailNormalizado });
        // 2. Se le pide que también traiga la contraseña
        consulta.select('+password');
        // 3. Recién con el await se ejecuta en la base
        const usuario = await consulta;

        return usuario;
    }

    /** Para cambiar la contraseña: hay que compararla con la actual */
    async buscarPorIdConPassword(id: string) {
        // Con un id de formato inválido, Mongoose fallaría con un error 500
        if (!isValidObjectId(id)) {
            return null;
        }

        const consulta = this.usuarioModel.findById(id);
        consulta.select('+password');
        const usuario = await consulta;

        return usuario;
    }

    async buscarPorId(id: string) {
        if (!isValidObjectId(id)) {
            return null;
        }

        const usuario = await this.usuarioModel.findById(id);
        return usuario;
    }

    /** Guarda la contraseña nueva (hasheada) y quita la obligación de cambiarla */
    async cambiarPassword(id: string, passwordNueva: string) {
        const hash = await bcrypt.hash(passwordNueva, 10);

        const filtro = { _id: id };
        const cambios = {
            password: hash,
            debeCambiarPassword: false,
        };
        await this.usuarioModel.updateOne(filtro, cambios);
    }
}