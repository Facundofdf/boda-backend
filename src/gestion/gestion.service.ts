import { Injectable } from '@nestjs/common';
import { Types } from 'mongoose';
import { CancionesService } from '../canciones/canciones.service.js';
import { ConfirmacionesService } from '../confirmaciones/confirmaciones.service.js';

/** Los 5 contadores de restricciones, en el mismo orden que el contrato */
const RESTRICCIONES = ['vegetariano', 'vegano', 'celiaco', 'diabetes', 'alergias'] as const;

@Injectable()
export class GestionService {
    constructor(
        private readonly confirmacionesService: ConfirmacionesService,
        private readonly cancionesService: CancionesService,
    ) { }

    /** Totales de UNA boda para el panel: quiénes asisten, cuántas personas y cuántos menús de cada tipo */
    async resumen(bodaId: Types.ObjectId) {
        // 1. Traigo los datos de esa boda (una consulta después de la otra)
        const confirmaciones = await this.confirmacionesService.listar(bodaId);
        const canciones = await this.cancionesService.listar(bodaId);

        // 2. Todo arranca en 0, con la forma del contrato
        const resumen = {
            confirmaciones: confirmaciones.length,
            asisten: {
                confirmaciones: 0,
                personas: 0,
            },
            noAsisten: {
                confirmaciones: 0,
            },
            menus: {
                vegetariano: 0,
                vegano: 0,
                celiaco: 0,
                diabetes: 0,
                alergias: 0,
                normalEstimado: 0,
            },
            canciones: canciones.length,
        };

        // 3. Recorro cada confirmación y voy sumando
        for (const confirmacion of confirmaciones) {
            if (confirmacion.asiste === false) {
                // Los que no asisten solo se cuentan: no suman personas ni menús
                resumen.noAsisten.confirmaciones = resumen.noAsisten.confirmaciones + 1;
            } else {
                resumen.asisten.confirmaciones = resumen.asisten.confirmaciones + 1;
                resumen.asisten.personas = resumen.asisten.personas + confirmacion.cantidadPersonas;

                for (const restriccion of RESTRICCIONES) {
                    resumen.menus[restriccion] = resumen.menus[restriccion] + confirmacion.restricciones[restriccion];
                }
            }
        }

        // 4. Menús normales = personas que asisten − todos los menús especiales
        let totalEspeciales = 0;
        for (const restriccion of RESTRICCIONES) {
            totalEspeciales = totalEspeciales + resumen.menus[restriccion];
        }

        const normalEstimado = resumen.asisten.personas - totalEspeciales;

        // Nunca negativo (puede pasar si una persona tiene dos restricciones, ej. celíaco y diabetes)
        if (normalEstimado < 0) {
            resumen.menus.normalEstimado = 0;
        } else {
            resumen.menus.normalEstimado = normalEstimado;
        }

        return resumen;
    }
}