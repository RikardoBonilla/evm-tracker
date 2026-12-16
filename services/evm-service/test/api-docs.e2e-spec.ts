import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';

describe('OpenAPI documentation (integration)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('serves the Swagger UI at /api-docs', async () => {
    await request(app.getHttpServer()).get('/api-docs').expect(HttpStatus.OK);
  });

  it('documents the health endpoint', async () => {
    const { body: document } = await request(app.getHttpServer())
      .get('/api-docs-json')
      .expect(HttpStatus.OK);

    expect(Object.keys(document.paths['/health'].get.responses)).toEqual(['200']);
  });

  it('documents the evaluate endpoint with its request, responses and reason codes', async () => {
    const { body: document } = await request(app.getHttpServer())
      .get('/api-docs-json')
      .expect(HttpStatus.OK);

    const evaluateOperation = document.paths['/evm/evaluate'].post;
    expect(evaluateOperation.description).toBeTruthy();
    expect(evaluateOperation.requestBody).toBeDefined();
    expect(Object.keys(evaluateOperation.responses)).toEqual(
      expect.arrayContaining(['200', '400', '500']),
    );
    expect(document.components.schemas.UnavailableReason.enum).toEqual([
      'NO_ACTIVITIES',
      'NO_ACTUAL_COST',
      'NO_PLANNED_VALUE',
      'NO_EARNED_VALUE',
    ]);
  });
});
