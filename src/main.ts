import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import dns from 'node:dns';
import { AppModule } from './app.module.js';
import { FiltroErrores } from './common/errores/filtro-errores.filter.js';

// En Vercel existe la variable VERCEL (vale "1"). En local no existe.
const estaEnVercel = process.env.VERCEL !== undefined;

// Solo en local: usa DNS públicos para resolver la cadena mongodb+srv de Atlas
// (algunos proveedores de internet fallan con este tipo de consulta)
if (!estaEnVercel) {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
}

async function bootstrap() {
  try {
    const app = await NestFactory.create(AppModule);

    // CORS solo en local: el front (4200) y el back (3000) están en puertos distintos.
    // En producción no hace falta: el rewrite /api de Vercel pone front y back en el mismo dominio.
    if (!estaEnVercel) {
      let origenDelFront = 'http://localhost:4200';
      if (process.env.FRONTEND_URL !== undefined) {
        origenDelFront = process.env.FRONTEND_URL;
      }

      app.enableCors({
        origin: origenDelFront,
        credentials: true,
      });
    }

    // Valida todos los DTOs:
    // - whitelist: descarta propiedades que no estén en el DTO
    // - forbidNonWhitelisted: si llegan propiedades de más, responde 400
    // - transform: convierte el body en una instancia del DTO (y los tipos, ej. "3" → 3)
    const validacion = new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    });
    app.useGlobalPipes(validacion);

    // Da a todos los errores el formato del contrato
    app.useGlobalFilters(new FiltroErrores());

    // Permite leer la cookie del token del usuario
    app.use(cookieParser());

    let puerto: string | number = 3000;
    if (process.env.PORT !== undefined) {
      puerto = process.env.PORT;
    }

    await app.listen(puerto);
  } catch (error) {
    console.error('No se pudo iniciar la app:', error);
    process.exit(1);
  }
}

// Sin await: en Vercel, app.listen() no "termina" y bloquearía la carga del módulo
bootstrap();