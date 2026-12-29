import { CanActivate, ExecutionContext, HttpStatus, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { CLAVE_LIMITE } from '../decorators/limite-envios.decorator.js';
import { ErrorApi } from '../errores/error-api.js';
import { LIMITE_GENERAL } from '../limites.js';
import type { Limite } from '../limites.js';

/** Lo que se guarda por cada "IP + ruta" */
interface RegistroEnvios {
    cantidad: number; // cuántos envíos lleva en la ventana actual
    reiniciaEn: number; // cuándo vuelve a cero (milisegundos)
}

/** Todos los registros, en memoria. La clave es "IP|ruta" */
const registros = new Map<string, RegistroEnvios>();

@Injectable()
export class LimiteSolicitudesGuard implements CanActivate {
    constructor(private readonly reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        // 1. ¿Qué límite tiene esta ruta? El suyo (si tiene @LimiteEnvios) o el general
        let limite: Limite = LIMITE_GENERAL;
        const limiteDeLaRuta = this.reflector.getAllAndOverride<Limite>(CLAVE_LIMITE, [context.getHandler(), context.getClass()]);
        if (limiteDeLaRuta !== undefined) {
            limite = limiteDeLaRuta;
        }

        // 2. ¿Quién envía y a qué ruta? Cada combinación tiene su propio contador
        const request = context.switchToHttp().getRequest<Request>();
        const nombreDeLaRuta = context.getClass().name + '.' + context.getHandler().name; // ej. "CancionesController.crear"
        const clave = this.obtenerIp(request) + '|' + nombreDeLaRuta;
        const ahora = Date.now();

        this.limpiarVencidos(ahora);

        const registro = registros.get(clave);

        // 3. Primer envío: arranca una cuenta nueva
        if (registro === undefined) {
            this.empezarCuenta(clave, ahora, limite);
            return true;
        }

        // 4. La ventana de tiempo ya pasó: arranca una cuenta nueva
        if (ahora >= registro.reiniciaEn) {
            this.empezarCuenta(clave, ahora, limite);
            return true;
        }

        // 5. Ya llegó al límite: se rechaza
        if (registro.cantidad >= limite.limit) {
            throw new ErrorApi(
                HttpStatus.TOO_MANY_REQUESTS,
                'DEMASIADAS_SOLICITUDES',
                'Hiciste muchos envíos seguidos. Esperá unos minutos y volvé a intentar.',
            );
        }

        // 6. Todavía puede: se suma uno
        registro.cantidad = registro.cantidad + 1;
        return true;
    }

    /** Crea (o reinicia) el contador de una IP + ruta */
    private empezarCuenta(clave: string, ahora: number, limite: Limite) {
        const nuevoRegistro: RegistroEnvios = {
            cantidad: 1,
            reiniciaEn: ahora + limite.ttl,
        };
        registros.set(clave, nuevoRegistro);
    }

    /**
     * La IP del visitante. En Vercel llega en el header x-forwarded-for
     * (Vercel lo sobrescribe, así que no se puede falsificar). Puede traer varias IPs separadas por coma:
     * la primera es la del visitante. En local no existe ese header y se usa la IP de la conexión.
     */
    private obtenerIp(request: Request): string {
        const reenviada = request.headers['x-forwarded-for'];

        if (typeof reenviada === 'string') {
            const listaDeIps = reenviada.split(',');
            const primeraIp = listaDeIps[0].trim();
            if (primeraIp !== '') {
                return primeraIp;
            }
        }

        if (request.ip !== undefined) {
            return request.ip;
        }

        return 'desconocida';
    }

    /** Para que la memoria no crezca sin límite: cuando hay muchos registros, se borran los vencidos */
    private limpiarVencidos(ahora: number) {
        if (registros.size < 1000) {
            return;
        }

        const claves = Array.from(registros.keys());
        for (const clave of claves) {
            const registro = registros.get(clave);
            if (registro !== undefined && ahora >= registro.reiniciaEn) {
                registros.delete(clave);
            }
        }
    }
}