import { CanActivate, ExecutionContext, HttpStatus, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { CLAVE_LIMITE } from '../decorators/limite-envios.decorator.js';
import { ErrorApi } from '../errores/error-api.js';
import { LIMITE_GENERAL, type Limite } from '../limites.js';

/** Por cada "IP + ruta": cuántos envíos lleva y cuándo se reinicia la cuenta */
const registros = new Map<string, { cantidad: number; reiniciaEn: number }>();

@Injectable()
export class LimiteSolicitudesGuard implements CanActivate {
    constructor(private readonly reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        // El límite de la ruta (si tiene @LimiteEnvios) o el general
        const limite =
            this.reflector.getAllAndOverride<Limite>(CLAVE_LIMITE, [context.getHandler(), context.getClass()]) ??
            LIMITE_GENERAL;

        const req = context.switchToHttp().getRequest<Request>();
        const ruta = `${context.getClass().name}.${context.getHandler().name}`; // cada ruta tiene su propio contador
        const clave = `${this.obtenerIp(req)}|${ruta}`;
        const ahora = Date.now();

        this.limpiarVencidos(ahora);

        const registro = registros.get(clave);

        // Primer envío o ventana vencida: arranca una cuenta nueva
        if (!registro || ahora >= registro.reiniciaEn) {
            registros.set(clave, { cantidad: 1, reiniciaEn: ahora + limite.ttl });
            return true;
        }

        if (registro.cantidad >= limite.limit) {
            throw new ErrorApi(
                HttpStatus.TOO_MANY_REQUESTS,
                'DEMASIADAS_SOLICITUDES',
                'Hiciste muchos envíos seguidos. Esperá unos minutos y volvé a intentar.',
            );
        }

        registro.cantidad++;
        return true;
    }

    /** En Vercel, la IP del visitante llega en x-forwarded-for (Vercel la sobrescribe: no se puede falsificar) */
    private obtenerIp(req: Request): string {
        const reenviada = req.headers['x-forwarded-for'];
        const ip = typeof reenviada === 'string' ? reenviada.split(',')[0].trim() : undefined;
        return ip || req.ip || 'desconocida';
    }

    /** Para que la memoria no crezca sin límite: cada tanto se borran las cuentas vencidas */
    private limpiarVencidos(ahora: number) {
        if (registros.size < 1000) return;
        for (const [clave, registro] of registros) {
            if (ahora >= registro.reiniciaEn) registros.delete(clave);
        }
    }
}