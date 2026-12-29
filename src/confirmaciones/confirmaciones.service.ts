import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model, Types } from 'mongoose';
import { BodasService } from '../bodas/bodas.service.js';
import { PlazoConfirmacion } from '../bodas/entities/boda.entity.js';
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
        private readonly bodasService: BodasService,
    ) { }

    // =====================================================================
    // Ruta pública: POST /bodas/:slug/confirmaciones
    // =====================================================================

    async crear(slug: string, dto: CreateConfirmacionDto) {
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

        // b) La boda: si no existe o no está activa, buscarActivaPorSlug lanza un 404
        const boda = await this.bodasService.buscarActivaPorSlug(slug);

        // c) Si los novios apagaron la sección de confirmar asistencia, no se aceptan confirmaciones
        if (boda.secciones.confirmar === false) {
            throw new ErrorApi(
                HttpStatus.FORBIDDEN,
                'SIN_PERMISO',
                'Esta invitación no está recibiendo confirmaciones.',
            );
        }

        // d) Fecha límite DE ESTA BODA: si ya pasó, corta acá con un 403
        this.validarPlazo(boda.confirmacion);

        // e) Datos listos para guardar (con la boda a la que pertenecen)
        const confirmacion = this.prepararDatos(boda._id, dto);

        // f) Ningún contador puede superar la cantidad de personas
        this.validarContadores(confirmacion);

        // g) ¿Ya existe, EN ESTA BODA, una confirmación con este nombre + teléfono?
        const existente = await this.buscarPorNombreYTelefono(confirmacion);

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

        // h) No existe: se crea
        const nueva = await this.guardarNueva(confirmacion);

        const respuestaCreada = {
            accion: 'creada',
            confirmacion: nueva,
        };
        return respuestaCreada;
    }

    // =====================================================================
    // Gestión (novios y superadmin): siempre dentro de UNA boda.
    // El controller ya verificó que la boda existe y pasa su _id.
    // =====================================================================

    /** Las confirmaciones de una boda, de la más nueva a la más vieja */
    async listar(bodaId: Types.ObjectId) {
        const filtro = {
            bodaId: bodaId,
        };

        const consulta = this.confirmacionModel.find(filtro);
        consulta.sort({ createdAt: -1 }); // -1 = las más recientes primero
        const confirmaciones = await consulta;

        return confirmaciones;
    }

    /** Como crear(), pero sin honeypot, sin fecha límite y sin mirar las secciones. Si ya existe, 409 */
    async crearAdmin(bodaId: Types.ObjectId, dto: CreateConfirmacionDto) {
        const confirmacion = this.prepararDatos(bodaId, dto);
        this.validarContadores(confirmacion);

        const existente = await this.buscarPorNombreYTelefono(confirmacion);
        if (existente !== null) {
            throw this.errorDuplicado(existente);
        }

        const nueva = await this.guardarNueva(confirmacion);
        return nueva;
    }

    /** PUT: reemplaza todos los datos de una confirmación de esa boda (mismo _id y createdAt) */
    async reemplazarAdmin(bodaId: Types.ObjectId, id: string, dto: CreateConfirmacionDto) {
        const existente = await this.buscarPorIdOFallar(bodaId, id);

        const confirmacion = this.prepararDatos(bodaId, dto);
        this.validarContadores(confirmacion);

        // Si cambió el nombre o el teléfono, puede chocar con OTRA confirmación de la misma boda.
        // $ne = "distinto de": se busca una con el mismo nombre + teléfono, pero que NO sea esta.
        const filtro = {
            bodaId: bodaId,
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

    async eliminar(bodaId: Types.ObjectId, id: string) {
        const confirmacion = await this.buscarPorIdOFallar(bodaId, id);
        await confirmacion.deleteOne();
    }

    // =====================================================================
    // Ayudantes privados
    // =====================================================================

    /** Lanza PLAZO_VENCIDO si la boda tiene fecha límite y ya pasó. Sin fecha límite, no hay plazo */
    private validarPlazo(plazo: PlazoConfirmacion | undefined) {
        if (plazo === undefined) {
            return;
        }

        const fechaLimite = plazo.fechaLimite;
        if (fechaLimite === undefined || fechaLimite === null) {
            return;
        }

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
    private prepararDatos(bodaId: Types.ObjectId, dto: CreateConfirmacionDto): Confirmacion {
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
            bodaId: bodaId,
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

    /** Busca, en la misma boda, una confirmación con el mismo nombre normalizado + teléfono (null si no hay) */
    private async buscarPorNombreYTelefono(confirmacion: Confirmacion) {
        const filtro = {
            bodaId: confirmacion.bodaId,
            nombreNormalizado: confirmacion.nombreNormalizado,
            telefono: confirmacion.telefono,
        };
        const encontrada = await this.confirmacionModel.findOne(filtro);
        return encontrada;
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
                const otra = await this.buscarPorNombreYTelefono(confirmacion);
                if (otra !== null) {
                    throw this.errorDuplicado(otra);
                }
            }

            // Cualquier otro error: se deja pasar (el filtro lo convierte en un 500)
            throw error;
        }
    }

    /** Devuelve la confirmación de ESA boda, o lanza 404 (también si el id tiene un formato inválido) */
    private async buscarPorIdOFallar(bodaId: Types.ObjectId, id: string) {
        const noEncontrada = new ErrorApi(HttpStatus.NOT_FOUND, 'NO_ENCONTRADO', 'No se encontró la confirmación.');

        if (!isValidObjectId(id)) {
            throw noEncontrada;
        }

        // Por id Y por boda: una confirmación de otra boda responde 404, como si no existiera
        const filtro = {
            _id: id,
            bodaId: bodaId,
        };
        const confirmacion = await this.confirmacionModel.findOne(filtro);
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