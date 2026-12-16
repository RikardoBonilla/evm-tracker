import { HttpStatus } from '@nestjs/common';
import request from 'supertest';
import { createTestApp, TestApp } from './support/test-app';

const PROJECTS_PATH = '/projects';
const UNKNOWN_ID = '6b0000000000000000000000';
const MALFORMED_ID = 'not-an-id';
/** The first run downloads the MongoDB binary (about 85 MB), which can take a few minutes. */
const MONGODB_STARTUP_TIMEOUT_MS = 300_000;

const PROJECT_RESPONSE_KEYS = ['createdAt', 'description', 'id', 'name', 'updatedAt'];

/** Checks the shape every project response must have. */
function expectProjectContract(project: Record<string, unknown>): void {
  expect(Object.keys(project).sort()).toEqual(PROJECT_RESPONSE_KEYS);
  expect(project.id).toMatch(/^[0-9a-f]{24}$/);
  expect(typeof project.name).toBe('string');
  expect(typeof project.description).toBe('string');
  expect(new Date(project.createdAt as string).toISOString()).toBe(project.createdAt);
  expect(new Date(project.updatedAt as string).toISOString()).toBe(project.updatedAt);
}

describe('Projects API (integration)', () => {
  let testApp: TestApp;

  const http = () => request(testApp.app.getHttpServer());
  const createProject = async (body: object) =>
    (await http().post(PROJECTS_PATH).send(body).expect(HttpStatus.CREATED)).body;

  beforeAll(async () => {
    testApp = await createTestApp();
  }, MONGODB_STARTUP_TIMEOUT_MS);

  afterEach(async () => {
    await testApp.clearDatabase();
  });

  afterAll(async () => {
    await testApp.close();
  });

  describe('POST /projects', () => {
    it('201: creates a project and returns the contract, with the name trimmed', async () => {
      const project = await createProject({ name: '  Office move  ', description: 'Q1' });

      expectProjectContract(project);
      expect(project).toMatchObject({ name: 'Office move', description: 'Q1' });
    });

    it('201: description is optional and defaults to an empty string', async () => {
      const project = await createProject({ name: 'No description' });

      expect(project.description).toBe('');
    });

    it('400: rejects a blank name, a name over 120 characters and unknown fields', async () => {
      const response = await http()
        .post(PROJECTS_PATH)
        .send({ name: 'x'.repeat(121), unexpected: true })
        .expect(HttpStatus.BAD_REQUEST);

      expect(response.body.message).toEqual(
        expect.arrayContaining([
          'name must be shorter than or equal to 120 characters',
          'property unexpected should not exist',
        ]),
      );
      await http().post(PROJECTS_PATH).send({ name: '   ' }).expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET /projects', () => {
    it('200: returns an empty list when there are no projects', async () => {
      const response = await http().get(PROJECTS_PATH).expect(HttpStatus.OK);

      expect(response.body).toEqual([]);
    });

    it('200: returns every project, newest first, with the contract', async () => {
      await createProject({ name: 'First' });
      await createProject({ name: 'Second' });

      const response = await http().get(PROJECTS_PATH).expect(HttpStatus.OK);

      expect(response.body.map((project: { name: string }) => project.name)).toEqual([
        'Second',
        'First',
      ]);
      response.body.forEach(expectProjectContract);
    });
  });

  describe('GET /projects/:id', () => {
    it('200: returns the project', async () => {
      const created = await createProject({ name: 'Find me' });

      const response = await http().get(`${PROJECTS_PATH}/${created.id}`).expect(HttpStatus.OK);

      expectProjectContract(response.body);
      expect(response.body).toEqual(created);
    });

    it('404: unknown id', async () => {
      const response = await http()
        .get(`${PROJECTS_PATH}/${UNKNOWN_ID}`)
        .expect(HttpStatus.NOT_FOUND);

      expect(response.body.message).toBe(`Project ${UNKNOWN_ID} not found`);
    });

    it('400: malformed id', async () => {
      await http().get(`${PROJECTS_PATH}/${MALFORMED_ID}`).expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('PATCH /projects/:id', () => {
    it('200: updates only the fields sent and returns the contract', async () => {
      const created = await createProject({ name: 'Old name', description: 'Keep me' });

      const response = await http()
        .patch(`${PROJECTS_PATH}/${created.id}`)
        .send({ name: 'New name' })
        .expect(HttpStatus.OK);

      expectProjectContract(response.body);
      expect(response.body).toMatchObject({
        id: created.id,
        name: 'New name',
        description: 'Keep me',
      });
    });

    it('400: rejects an invalid value', async () => {
      const created = await createProject({ name: 'Valid' });

      await http()
        .patch(`${PROJECTS_PATH}/${created.id}`)
        .send({ name: '' })
        .expect(HttpStatus.BAD_REQUEST);
    });

    it('404: unknown id', async () => {
      await http()
        .patch(`${PROJECTS_PATH}/${UNKNOWN_ID}`)
        .send({ name: 'Anything' })
        .expect(HttpStatus.NOT_FOUND);
    });
  });

  describe('DELETE /projects/:id', () => {
    it('204: deletes the project, which is then not found', async () => {
      const created = await createProject({ name: 'Delete me' });

      const response = await http()
        .delete(`${PROJECTS_PATH}/${created.id}`)
        .expect(HttpStatus.NO_CONTENT);

      expect(response.body).toEqual({});
      await http().get(`${PROJECTS_PATH}/${created.id}`).expect(HttpStatus.NOT_FOUND);
    });

    it('204: also soft-deletes its activities, and only its activities (cascade)', async () => {
      const deleted = await createProject({ name: 'Delete me' });
      const kept = await createProject({ name: 'Keep me' });
      const activity = {
        name: 'Design',
        budgetAtCompletion: 10000,
        plannedProgressPercent: 100,
        actualProgressPercent: 100,
        actualCost: 9000,
      };
      for (const project of [deleted, deleted, kept]) {
        await http()
          .post(`${PROJECTS_PATH}/${project.id}/activities`)
          .send(activity)
          .expect(HttpStatus.CREATED);
      }

      await http().delete(`${PROJECTS_PATH}/${deleted.id}`).expect(HttpStatus.NO_CONTENT);

      const deletedProject = await testApp.raw.project(deleted.id);
      const deletedActivities = await testApp.raw.activitiesOfProject(deleted.id);
      const keptActivities = await testApp.raw.activitiesOfProject(kept.id);

      expect(deletedProject?.deletedAt).toBeInstanceOf(Date);
      expect(deletedActivities).toHaveLength(2);
      for (const activity of deletedActivities) {
        expect(activity.deletedAt).toEqual(deletedProject?.deletedAt);
      }
      expect(keptActivities.map((activity) => activity.deletedAt)).toEqual([null]);
    });

    it('404: unknown id', async () => {
      await http().delete(`${PROJECTS_PATH}/${UNKNOWN_ID}`).expect(HttpStatus.NOT_FOUND);
    });
  });
});
