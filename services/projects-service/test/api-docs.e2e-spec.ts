import { HttpStatus } from '@nestjs/common';
import request from 'supertest';
import { createTestApp, TestApp } from './support/test-app';

/** The first run downloads the MongoDB binary (about 85 MB), which can take a few minutes. */
const MONGODB_STARTUP_TIMEOUT_MS = 300_000;

interface Operation {
  summary?: string;
  parameters?: { name: string; in: string; schema?: { type?: string } }[];
  requestBody?: unknown;
  responses: Record<string, { description?: string }>;
}
type OpenApiPaths = Record<string, Record<string, Operation>>;

const PROJECT = '/projects/{id}';
const ACTIVITIES = '/projects/{projectId}/activities';
const ACTIVITY = '/projects/{projectId}/activities/{activityId}';

/** Every endpoint and the status codes it must document. */
const EXPECTED_RESPONSES: Record<string, string[]> = {
  'post /projects': ['201', '400'],
  'get /projects': ['200'],
  [`get ${PROJECT}`]: ['200', '400', '404'],
  [`patch ${PROJECT}`]: ['200', '400', '404'],
  [`delete ${PROJECT}`]: ['204', '400', '404'],
  [`post ${PROJECT}/restore`]: ['200', '400', '404', '409'],
  [`post ${ACTIVITIES}`]: ['201', '400', '404'],
  [`get ${ACTIVITIES}`]: ['200', '400', '404'],
  [`get ${ACTIVITY}`]: ['200', '400', '404'],
  [`patch ${ACTIVITY}`]: ['200', '400', '404'],
  [`delete ${ACTIVITY}`]: ['204', '400', '404'],
  [`post ${ACTIVITY}/restore`]: ['200', '400', '404', '409'],
  'get /projects/{projectId}/indicators': ['200', '400', '404', '502', '503'],
  'get /health': ['200', '503'],
};

const WITH_BODY = ['post /projects', `patch ${PROJECT}`, `post ${ACTIVITIES}`, `patch ${ACTIVITY}`];

describe('Swagger at /api-docs (integration)', () => {
  let testApp: TestApp;
  let paths: OpenApiPaths;
  let operations: [string, Operation][];

  beforeAll(async () => {
    testApp = await createTestApp();
    const response = await request(testApp.app.getHttpServer())
      .get('/api-docs-json')
      .expect(HttpStatus.OK);
    paths = response.body.paths;
    operations = Object.entries(paths).flatMap(([path, methods]) =>
      Object.entries(methods).map(([method, operation]): [string, Operation] => [
        `${method} ${path}`,
        operation,
      ]),
    );
  }, MONGODB_STARTUP_TIMEOUT_MS);

  afterAll(async () => {
    await testApp.close();
  });

  it('serves the Swagger UI', async () => {
    const response = await request(testApp.app.getHttpServer())
      .get('/api-docs')
      .expect(HttpStatus.OK);

    expect(response.headers['content-type']).toContain('text/html');
  });

  it('documents every endpoint, and only those', () => {
    expect(operations.map(([key]) => key).sort()).toEqual(Object.keys(EXPECTED_RESPONSES).sort());
  });

  it('every endpoint has a summary and exactly its status codes, each with a description', () => {
    for (const [key, operation] of operations) {
      expect({ key, summary: Boolean(operation.summary) }).toEqual({ key, summary: true });
      expect({ key, codes: Object.keys(operation.responses).sort() }).toEqual({
        key,
        codes: EXPECTED_RESPONSES[key],
      });
      for (const [code, response] of Object.entries(operation.responses)) {
        expect({ key, code, described: Boolean(response.description) }).toEqual({
          key,
          code,
          described: true,
        });
      }
    }
  });

  it('path ids are documented as strings, and request bodies have a schema', () => {
    for (const [key, operation] of operations) {
      for (const parameter of operation.parameters ?? []) {
        expect({ key, name: parameter.name, type: parameter.schema?.type }).toEqual({
          key,
          name: parameter.name,
          type: 'string',
        });
      }
    }
    for (const key of WITH_BODY) {
      const [method, path] = key.split(' ');
      expect({ key, body: Boolean(paths[path][method].requestBody) }).toEqual({ key, body: true });
    }
  });
});
