import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { StandardSchemaValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new StandardSchemaValidationPipe());
  app.enableCors({
    origin: process.env.FRONTEND_URI || 'http://localhost:5173',
    credentials: true,
  });
  await app.listen(process.env.PORT ?? 8000);
}
await bootstrap();
