import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

/**
 * Igual que el ThrottlerGuard de Nest, pero toma la IP real del visitante.
 * En Vercel, la app está detrás de un proxy: la IP de la conexión es la de Vercel,
 * y la del visitante llega en el header x-forwarded-for (Vercel lo sobrescribe, así que no se puede falsificar).
 * En local no existe ese header y se usa la IP de la conexión.
 */
@Injectable()
export class LimiteSolicitudesGuard extends ThrottlerGuard {
    protected async getTracker(req: Record<string, any>): Promise<string> {
        const reenviada = req.headers?.['x-forwarded-for'];
        const ipVisitante = typeof reenviada === 'string' ? reenviada.split(',')[0].trim() : undefined;
        return ipVisitante || req.ip;
    }
}