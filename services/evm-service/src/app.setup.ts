import { INestApplication, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { API_DOCS_PATH, API_VERSION } from './app.constants';

function setupApiDocs(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('EVM Service')
    .setDescription(
      'Stateless service that calculates Earned Value Management indicators. It has no database: ' +
        'it receives activity values and returns the indicators.',
    )
    .setVersion(API_VERSION)
    .build();
  SwaggerModule.setup(API_DOCS_PATH, app, SwaggerModule.createDocument(app, config));
}

/** Shared by main.ts and the integration tests, so both run the same configuration. */
export function configureApp(app: INestApplication): void {
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  setupApiDocs(app);
}
