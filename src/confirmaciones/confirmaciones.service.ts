import { HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model, Types } from 'mongoose';
import { ErrorApi } from '../common/errores/error-api.js';
import { normalizarNombre } from '../common/utils/normalizar-nombre.js';
import { CreateConfirmacionDto } from './dto/crear-confirmacion.dto.js';
import { RestriccionesDto } from './dto/restricciones.dto.js';
import { Confirmacion, Restricciones } from './entities/confirmacion.entity.js';

/** Los nombres de los 5 contadores de restricciones (para recorrerlos uno por uno) */
const NOMBRES_RESTRICCIONES = ['vegetariano', 'vegano', 'celiaco', 'diabetes', 'alergias'] as const;

@Injectable()
export class ConfirmacionesService {
    constructor(
        @InjectModel(Confirmacion.name) private readonly confirmacionModel: Model<Confirmacion>,
        private readonly config: ConfigService,
    ) { }

    // =====================================================================
    // Ruta pública: POST /confirmaciones
    // =====================================================================

    async crear(dto: CreateConfirmacionDto) {
        // a) Honeypot: si el campo oculto trae algo, es un bot.
        //    Se responde como si se hubiera guardado, pero no se guarda nada.
        let esUnBot = false;
        if (dto.sitioWeb !== undefined && dto.sitioWeb !== '') {
            esUnBot = true;
        }

        if (esUnBot) {
            const ahora = new Date();
            const confirmacionFalsa = {
                _id: new Types.ObjectId(),
                nombre: dto.nombre,
                apellidoOGrupo: dto.apellidoOGrupo,
                telefono: dto.telefono,
                asiste: dto.asiste,
                createdAt: ahora,
                updatedAt: ahora,
            };
            const respuestaFalsa = {
                accion: 'creada',
                confirmacion: confirmacionFalsa,
            };
            return respuestaFalsa;
        }

        // b) Fecha límite: si ya pasó, corta acá con un 403
        this.validarPlazo();

        // c) Datos listos para guardar
        const confirmacion = this.prepararDatos(dto);

        // d) Ningún contador puede superar la cantidad de personas
        this.validarContadores(confirmacion);

        // e) ¿Ya existe una confirmación con este nombre + teléfono?
        const existente = await this.buscarPorNombreYTelefono(confirmacion.nombreNormalizado, confirmacion.telefono);

        if (existente !== null) {
            // Existe, y el invitado todavía no eligió "Actualizar": 409 para que el front muestre el modal
            if (dto.reemplazar !== true) {
                throw this.errorDuplicado(existente);
            }

            // Eligió "Actualizar": se reemplazan sus datos (mismo _id y createdAt)
            existente.set(confirmacion);
            await existente.save();

            const respuestaActualizada = {
                accion: 'actualizada',
                confirmacion: existente,
            };
            return respuestaActualizada;
        }

        // f) No existe: se crea
        const nueva = await this.guardarNueva(confirmacion);

        const respuestaCreada = {
            accion: 'creada',
            confirmacion: nueva,
        };
        return respuestaCreada;
    }

    // =====================================================================
    // Métodos del admin
    // =====================================================================

    /** Todas las confirmaciones, de la más nueva a la más vieja */
    async listar() {
        const consulta = this.confirmacionModel.find();
        consulta.sort({ createdAt: -1 }); // -1 = las más recientes primero
        const confirmaciones = await consulta;

        return confirmaciones;
    }

    /** Como crear(), pero sin honeypot ni fecha límite. Si ya existe, 409 (el admin edita la existente) */
    async crearAdmin(dto: CreateConfirmacionDto) {
        const confirmacion = this.prepararDatos(dto);
        this.validarContadores(confirmacion);

        const existente = await this.buscarPorNombreYTelefono(confirmacion.nombreNormalizado, confirmacion.telefono);
        if (existente !== null) {
            throw this.errorDuplicado(existente);
        }

        const nueva = await this.guardarNueva(confirmacion);
        return nueva;
    }

    /** PUT: reemplaza todos los datos de una confirmación (mismo _id y createdAt) */
    async reemplazarAdmin(id: string, dto: CreateConfirmacionDto) {
        const existente = await this.buscarPorIdOFallar(id);

        const confirmacion = this.prepararDatos(dto);
        this.validarContadores(confirmacion);

        // Si cambió el nombre o el teléfono, puede chocar con OTRA confirmación.
        // $ne = "distinto de": se busca una con el mismo nombre + teléfono, pero que NO sea esta.
        const filtro = {
            nombreNormalizado: confirmacion.nombreNormalizado,
            telefono: confirmacion.telefono,
            _id: { $ne: existente._id },
        };
        const otra = await this.confirmacionModel.findOne(filtro);
        if (otra !== null) {
            throw this.errorDuplicado(otra);
        }

        existente.set(confirmacion);
        await existente.save();
        return existente;
    }

    async eliminar(id: string) {
        const confirmacion = await this.buscarPorIdOFallar(id);
        await confirmacion.deleteOne();
    }

    // =====================================================================
    // Ayudantes privados
    // =====================================================================

    /** Lanza PLAZO_VENCIDO si ya pasó la fecha límite para confirmar */
    private validarPlazo() {
        const textoFechaLimite = this.config.getOrThrow<string>('FECHA_LIMITE_CONFIRMACION');
        const fechaLimite = new Date(textoFechaLimite);
        const ahora = new Date();

        if (ahora >= fechaLimite) {
            throw new ErrorApi(
                HttpStatus.FORBIDDEN,
                'PLAZO_VENCIDO',
                'El plazo para confirmar asistencia terminó. Si necesitás confirmar, escribiles a los novios.',
            );
        }
    }

    /** Deja los datos del formulario listos para guardar (con todos los campos, aunque algunos sean undefined) */
    private prepararDatos(dto: CreateConfirmacionDto): Confirmacion {
        // Valores para cuando NO asiste
        let cantidadPersonas = 0;
        let restricciones = this.completarRestricciones(undefined);
        let detalleAlergias: string | undefined = undefined;

        // Si asiste, se usan los datos que mandó
        if (dto.asiste) {
            // El DTO ya garantiza que, si asiste, la cantidad existe. El if es por las dudas.
            if (dto.cantidadPersonas !== undefined) {
                cantidadPersonas = dto.cantidadPersonas;
            } else {
                cantidadPersonas = 1;
            }

            restricciones = this.completarRestricciones(dto.restricciones);

            // El detalle solo tiene sentido si hay alguien con alergias
            if (restricciones.alergias > 0) {
                detalleAlergias = dto.detalleAlergias;
            }
        }

        const datos: Confirmacion = {
            nombre: dto.nombre,
            apellidoOGrupo: dto.apellidoOGrupo,
            telefono: dto.telefono,
            nombreNormalizado: normalizarNombre(dto.nombre),
            asiste: dto.asiste,
            cantidadPersonas: cantidadPersonas,
            restricciones: restricciones,
            detalleAlergias: detalleAlergias,
            mensaje: dto.mensaje,
        };
        return datos;
    }

    /** Arma los 5 contadores: los que vinieron con su valor, y los que no vinieron en 0 */
    private completarRestricciones(recibidas: RestriccionesDto | undefined): Restricciones {
        const restricciones: Restricciones = {
            vegetariano: 0,
            vegano: 0,
            celiaco: 0,
            diabetes: 0,
            alergias: 0,
        };

        if (recibidas === undefined) {
            return restricciones;
        }

        for (const nombre of NOMBRES_RESTRICCIONES) {
            const valorRecibido = recibidas[nombre];
            if (valorRecibido !== undefined) {
                restricciones[nombre] = valorRecibido;
            }
        }

        return restricciones;
    }

    /** Lanza DATOS_INVALIDOS si algún contador de restricciones supera la cantidad de personas */
    private validarContadores(confirmacion: Confirmacion) {
        const errores: string[] = [];

        for (const nombre of NOMBRES_RESTRICCIONES) {
            const cantidad = confirmacion.restricciones[nombre];
            if (cantidad > confirmacion.cantidadPersonas) {
                errores.push(
                    `Indicaste ${cantidad} personas con restricción "${nombre}", pero son ${confirmacion.cantidadPersonas} en total.`,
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

    /** Busca una confirmación por nombre normalizado + teléfono (devuelve null si no hay) */
    private async buscarPorNombreYTelefono(nombreNormalizado: string, telefono: string) {
        const filtro = {
            nombreNormalizado: nombreNormalizado,
            telefono: telefono,
        };
        const confirmacion = await this.confirmacionModel.findOne(filtro);
        return confirmacion;
    }

    /** Crea la confirmación. Si dos envíos llegan juntos, el segundo choca con el índice único (código 11000) → 409 */
    private async guardarNueva(confirmacion: Confirmacion) {
        try {
            const nueva = await this.confirmacionModel.create(confirmacion);
            return nueva;
        } catch (error) {
            // En un catch, TypeScript no sabe qué tipo de error llegó: lo tratamos como algo que puede tener "code"
            const errorDeMongo = error as { code?: number };

            if (errorDeMongo.code === 11000) {
                const otra = await this.buscarPorNombreYTelefono(confirmacion.nombreNormalizado, confirmacion.telefono);
                if (otra !== null) {
                    throw this.errorDuplicado(otra);
                }
            }

            // Cualquier otro error: se deja pasar (el filtro lo convierte en un 500)
            throw error;
        }
    }

    /** Devuelve la confirmación, o lanza 404 (también si el id tiene un formato inválido) */
    private async buscarPorIdOFallar(id: string) {
        const noEncontrada = new ErrorApi(HttpStatus.NOT_FOUND, 'NO_ENCONTRADO', 'No se encontró la confirmación.');

        if (!isValidObjectId(id)) {
            throw noEncontrada;
        }

        const confirmacion = await this.confirmacionModel.findById(id);
        if (confirmacion === null) {
            throw noEncontrada;
        }

        return confirmacion;
    }

    /** Arma el 409 con los datos mínimos que necesita el modal del front */
    private errorDuplicado(existente: Confirmacion) {
        const confirmacionExistente = {
            nombre: existente.nombre,
            apellidoOGrupo: existente.apellidoOGrupo,
            asiste: existente.asiste,
            cantidadPersonas: existente.cantidadPersonas,
        };

        return new ErrorApi(
            HttpStatus.CONFLICT,
            'CONFIRMACION_DUPLICADA',
            `Ya existe una confirmación a nombre de ${existente.nombre} con ese teléfono.`,
            { confirmacionExistente: confirmacionExistente },
        );
    }
}