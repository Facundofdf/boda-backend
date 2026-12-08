import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import dns from 'node:dns';
import { AppModule } from './app.module.js';
import { FiltroErrores } from './common/errores/filtro-errores.filter.js';

if (!process.env.VERCEL) {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  if (!process.env.VERCEL) {
    app.enableCors({
      origin: process.env.FRONTEND_URL ?? 'http://localhost:4200',
      credentials: true,
    });
  }

  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );

  app.useGlobalFilters(new FiltroErrores());

  app.use(cookieParser());

  await app.listen(process.env.PORT ?? 3000);
}

bootstrap().catch((error) => {
  console.error('No se pudo iniciar la app:', error);
  process.exit(1);
});