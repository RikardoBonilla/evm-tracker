import { INestApplication, ValidationPipe } from '@nestjs/common';

/** Shared by main.ts and the integration tests, so both run the same configuration. */
export function configureApp(app: INestApplication): void {
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
}
