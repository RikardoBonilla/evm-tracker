import { HttpStatus } from '@nestjs/common';
import request from 'supertest';
import { DATABASE_UNAVAILABLE_MESSAGE } from '../src/health/health.constants';
import { createTestApp, TestApp } from './support/test-app';

/** The first run downloads the MongoDB binary (about 85 MB), which can take a few minutes. */
const MONGODB_STARTUP_TIMEOUT_MS = 300_000;

describe('GET /health (integration)', () => {
  let testApp: TestApp;

  beforeAll(async () => {
    testApp = await createTestApp();
  }, MONGODB_STARTUP_TIMEOUT_MS);

  afterAll(async () => {
    await testApp.close();
  });

  it('answers 200 when MongoDB is up', async () => {
    const response = await request(testApp.app.getHttpServer())
      .get('/health')
      .expect(HttpStatus.OK);
    expect(response.body).toEqual({ status: 'ok', database: 'up' });
  });

  it('answers 503 when MongoDB is down', async () => {
    await testApp.stopDatabase();

    const response = await request(testApp.app.getHttpServer())
      .get('/health')
      .expect(HttpStatus.SERVICE_UNAVAILABLE);
    expect(response.body.message).toBe(DATABASE_UNAVAILABLE_MESSAGE);
  });
});
