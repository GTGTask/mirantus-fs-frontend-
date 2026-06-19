import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  // Allow any localhost origin (any port) so a local Next.js/Remix dev server
  // can call the API regardless of which port it ends up on.
  app.enableCors({
    origin: /^http:\/\/localhost(:\d+)?$/,
  });

  // Global validation: strip unknown props, transform payloads to DTO classes,
  // and reject malformed input with 400.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );

  const port = Number.parseInt(process.env.PORT ?? '4000', 10);
  await app.listen(port, '0.0.0.0');

  // eslint-disable-next-line no-console
  console.log(`Screening Appointments API listening on http://localhost:${port}`);
}

void bootstrap();
