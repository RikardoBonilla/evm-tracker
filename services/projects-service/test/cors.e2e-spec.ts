import { HttpStatus } from '@nestjs/common';
import request from 'supertest';
import { createTestApp, TestApp } from './support/test-app';

/** The first run downloads the MongoDB binary (about 85 MB), which can take a few minutes. */
const MONGODB_STARTUP_TIMEOUT_MS = 300_000;
const ALLOWED_ORIGIN = 'http://localhost:8081';
const OTHER_ORIGIN = 'http://evil.example';
const ALLOW_ORIGIN_HEADER = 'access-control-allow-origin';

describe('CORS (integration)', () => {
  let testApp: TestApp;
  const http = () => request(testApp.app.getHttpServer());

  beforeAll(async () => {
    testApp = await createTestApp({ corsOrigins: `${ALLOWED_ORIGIN}, http://192.168.1.20:8081` });
  }, MONGODB_STARTUP_TIMEOUT_MS);

  afterAll(async () => {
    await testApp.close();
  });

  it('allows a configured origin', async () => {
    const response = await http()
      .get('/projects')
      .set('Origin', ALLOWED_ORIGIN)
      .expect(HttpStatus.OK);

    expect(response.headers[ALLOW_ORIGIN_HEADER]).toBe(ALLOWED_ORIGIN);
  });

  it('answers the browser preflight for a configured origin', async () => {
    const response = await http()
      .options('/projects')
      .set('Origin', ALLOWED_ORIGIN)
      .set('Access-Control-Request-Method', 'PATCH')
      .expect(HttpStatus.NO_CONTENT);

    expect(response.headers[ALLOW_ORIGIN_HEADER]).toBe(ALLOWED_ORIGIN);
    expect(response.headers['access-control-allow-methods']).toContain('PATCH');
  });

  it('does not allow any other origin', async () => {
    const response = await http()
      .get('/projects')
      .set('Origin', OTHER_ORIGIN)
      .expect(HttpStatus.OK);

    expect(response.headers[ALLOW_ORIGIN_HEADER]).toBeUndefined();
  });
});
