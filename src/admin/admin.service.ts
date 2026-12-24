import { Injectable } from '@nestjs/common';
import { CancionesService } from '../canciones/canciones.service.js';
import { ConfirmacionesService } from '../confirmaciones/confirmaciones.service.js';

// Los 5 contadores, en el mismo orden que el contrato
const RESTRICCIONES = ['vegetariano', 'vegano', 'celiaco', 'diabetes', 'alergias'] as const;

@Injectable()
export class AdminService {
    constructor(
        private readonly confirmacionesService: ConfirmacionesService,
        private readonly cancionesService: CancionesService,
    ) { }

    /** Totales para el panel: quiénes asisten, cuántas personas y cuántos menús de cada tipo */
    async resumen() {
        // Dos consultas independientes: acá SÍ conviene Promise.all (se lanzan en paralelo)
        const [confirmaciones, canciones] = await Promise.all([
            this.confirmacionesService.listar(),
            this.cancionesService.listar(),
        ]);

        // 1. Todo arranca en 0, con la forma del contrato
        const resumen = {
            confirmaciones: confirmaciones.length,
            asisten: { confirmaciones: 0, personas: 0 },
            noAsisten: { confirmaciones: 0 },
            menus: { vegetariano: 0, vegano: 0, celiaco: 0, diabetes: 0, alergias: 0, normalEstimado: 0 },
            canciones: canciones.length,
        };

        // 2. Se recorre cada confirmación y se va sumando
        for (const confirmacion of confirmaciones) {
            if (!confirmacion.asiste) {
                resumen.noAsisten.confirmaciones++;
                continue; // pasa a la siguiente: los que no asisten no suman personas ni menús
            }

            resumen.asisten.confirmaciones++;
            resumen.asisten.personas += confirmacion.cantidadPersonas;

            for (const restriccion of RESTRICCIONES) {
                resumen.menus[restriccion] += confirmacion.restricciones[restriccion];
            }
        }

        // 3. Menús normales = personas que asisten − todos los menús especiales
        let totalEspeciales = 0;
        for (const restriccion of RESTRICCIONES) {
            totalEspeciales += resumen.menus[restriccion];
        }
        resumen.menus.normalEstimado = Math.max(0, resumen.asisten.personas - totalEspeciales);

        return resumen;
    }
}