import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module.js';
import { assertLocalDemoConfig, allowedDemoOrigins } from './demo-config.js';

async function bootstrap() {
  assertLocalDemoConfig(process.env);
  const app = await NestFactory.create(AppModule);

  const allowedOrigins = allowedDemoOrigins(process.env.ALLOWED_ORIGINS);

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  await app.listen(Number(process.env.PORT ?? 3000), '127.0.0.1');
}
await bootstrap();
