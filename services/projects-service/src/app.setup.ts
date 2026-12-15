import { INestApplication, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { API_DOCS_PATH, API_VERSION } from './app.constants';

function setupApiDocs(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('Projects Service')
    .setDescription(
      'Projects and their activities, stored in MongoDB, and their Earned Value Management ' +
        'indicators, calculated by evm-service.\n\n' +
        '**Soft delete:** DELETE never removes data. It sets `deletedAt`, and the API then treats ' +
        'the project or activity as missing (404). Deleting a project also deletes its active ' +
        'activities with the same `deletedAt`. The restore endpoints bring them back.',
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
