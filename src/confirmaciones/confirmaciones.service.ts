import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Confirmacion } from './entities/confirmacion.entity.js';
import { CreateConfirmacionDto } from './dto/crear-confirmacion.dto.js';
import { ConfigService } from '@nestjs/config';
import { ErrorApi } from '../common/errores/error-api.js';
import { normalizarNombre } from '../common/utils/normalizar-nombre.js';

const RESTRICCIONES_EN_CERO = {
    vegetariano: 0,
    vegano: 0,
    celiaco: 0,
    diabetes: 0,
    alergias: 0
};

@Injectable()
export class ConfirmacionesService {
    constructor(
        @InjectModel(Confirmacion.name) private readonly confirmacionModel: Model<Confirmacion>,
        private readonly config: ConfigService,
    ) { }

    async crear(createConfirmacionDto: CreateConfirmacionDto) {
        // Separo el honeypot del resto
        const { sitioWeb, reemplazar, ...datos } = createConfirmacionDto;

        //Si el campo oculto trae algo, es un bot, preparo la respuesta falsa
        if (sitioWeb) {
            const ahora = new Date();
            return {
                accion: 'creada',
                confirmacion: { _id: new Types.ObjectId(), ...datos, createdAt: ahora, updatedAt: ahora },
            };
        }

        // Fecha limite, si vencio, corta aca con un 403
        this.validarPlazo();

        const confirmacion = this.prepararDatos(datos);
        this.validarContadores(confirmacion);

        // Confirmacion de nombre + telefono
        const filtro = { nombreNormalizado: confirmacion.nombreNormalizado, telefono: confirmacion.telefono };
        const existente = await this.confirmacionModel.findOne(filtro);

        if (existente) {
            //Existe y el invitado todavia no elegio actualizar.
            if (reemplazar !== true) {
                throw this.errorDuplicado(existente);
            }

            //Eligio actualizar
            existente.set(confirmacion);
            await existente.save();
            return { accion: 'actualizada', confirmacion: existente };
        }

        //No existe, por lo tanto se crea.
        try {
            const confirmacionCreada = await this.confirmacionModel.create(confirmacion);
            return { accion: 'creada', confirmacion: confirmacionCreada };
        } catch (error) {
            if ((error as { code?: number }).code === 11000) {
                const ERROR_11000 = await this.confirmacionModel.findOne(filtro);
                if (ERROR_11000) throw this.errorDuplicado(ERROR_11000);
            }
            throw error;
        }

    }

    private validarPlazo() {
        const fechaLimite = new Date(this.config.getOrThrow<string>('FECHA_LIMITE_CONFIRMACION'));
        if (new Date() >= fechaLimite) {
            throw new ErrorApi(
                HttpStatus.FORBIDDEN,
                'PLAZO_VENCIDO',
                'El plazo para confirmar asistencia terminó. Si necesitás confirmar, escribiles a los novios.',
            );
        }
    }

    private prepararDatos(datos: Omit<CreateConfirmacionDto, 'sitioWeb' | 'reemplazar'>) {
        let cantidadPersonas = 0;
        let restricciones = { ...RESTRICCIONES_EN_CERO };
        let detalleAlergias: string | undefined = undefined;

        if (datos.asiste) {
            cantidadPersonas = datos.cantidadPersonas ?? 1;
            restricciones = { ...RESTRICCIONES_EN_CERO, ...datos.restricciones };
            if (restricciones.alergias > 0) {
                detalleAlergias = datos.detalleAlergias;
            }
        }

        return {
            nombre: datos.nombre,
            apellidoOGrupo: datos.apellidoOGrupo,
            telefono: datos.telefono,
            nombreNormalizado: normalizarNombre(datos.nombre),
            asiste: datos.asiste,
            cantidadPersonas,
            restricciones,
            detalleAlergias,
            mensaje: datos.mensaje,
        };
    }

    private validarContadores(confirmacion: { cantidadPersonas: number; restricciones: Record<string, number> }) {
        const errores: string[] = [];
        for (const [restriccion, cantidad] of Object.entries(confirmacion.restricciones)) {
            if (cantidad > confirmacion.cantidadPersonas) {
                errores.push(
                    `Indicaste ${cantidad} personas con restricción "${restriccion}", pero son ${confirmacion.cantidadPersonas} en total.`,
                );
            }
        }

        if (errores.length > 0) {
            throw new ErrorApi(
                HttpStatus.BAD_REQUEST,
                'DATOS_INVALIDOS',
                'Revisá los datos ingresados.',
                { detalles: errores },
            );
        }
    }

    private errorDuplicado(existente: Confirmacion) {
        return new ErrorApi(
            HttpStatus.CONFLICT,
            'CONFIRMACION_DUPLICADA',
            `Ya existe una confirmación a nombre de ${existente.nombre} con ese teléfono.`,
            {
                confirmacionExistente: {
                    nombre: existente.nombre,
                    apellidoOGrupo: existente.apellidoOGrupo,
                    asiste: existente.asiste,
                    cantidadPersonas: existente.cantidadPersonas,
                },
            },
        );
    }
}