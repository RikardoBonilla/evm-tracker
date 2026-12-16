import { HttpStatus } from '@nestjs/common';
import request from 'supertest';
import { createTestApp, TestApp } from './support/test-app';

const UNKNOWN_ID = '6b0000000000000000000000';
const MALFORMED_ID = 'not-an-id';
/** The first run downloads the MongoDB binary (about 85 MB), which can take a few minutes. */
const MONGODB_STARTUP_TIMEOUT_MS = 300_000;

const DESIGN = {
  name: 'Design',
  budgetAtCompletion: 10000,
  plannedProgressPercent: 100,
  actualProgressPercent: 100,
  actualCost: 9000,
};
const DEVELOPMENT = {
  name: 'Development',
  budgetAtCompletion: 20000,
  plannedProgressPercent: 50,
  actualProgressPercent: 40,
  actualCost: 10000,
};
const TESTING = {
  name: 'Testing',
  budgetAtCompletion: 10000,
  plannedProgressPercent: 20,
  actualProgressPercent: 30,
  actualCost: 2500,
};

const ACTIVITY_RESPONSE_KEYS = [
  'actualCost',
  'actualProgressPercent',
  'budgetAtCompletion',
  'createdAt',
  'id',
  'name',
  'plannedProgressPercent',
  'projectId',
  'updatedAt',
];

/** Checks the shape every activity response must have. */
function expectActivityContract(activity: Record<string, unknown>, projectId: string): void {
  expect(Object.keys(activity).sort()).toEqual(ACTIVITY_RESPONSE_KEYS);
  expect(activity.id).toMatch(/^[0-9a-f]{24}$/);
  expect(activity.projectId).toBe(projectId);
  expect(typeof activity.name).toBe('string');
  for (const key of [
    'budgetAtCompletion',
    'plannedProgressPercent',
    'actualProgressPercent',
    'actualCost',
  ]) {
    expect(typeof activity[key]).toBe('number');
  }
  expect(new Date(activity.createdAt as string).toISOString()).toBe(activity.createdAt);
  expect(new Date(activity.updatedAt as string).toISOString()).toBe(activity.updatedAt);
}

describe('Activities API (integration)', () => {
  let testApp: TestApp;
  let projectId: string;

  const http = () => request(testApp.app.getHttpServer());
  const activitiesPath = (id = projectId) => `/projects/${id}/activities`;
  const createActivity = async (body: object, id = projectId) =>
    (await http().post(activitiesPath(id)).send(body).expect(HttpStatus.CREATED)).body;

  beforeAll(async () => {
    testApp = await createTestApp();
  }, MONGODB_STARTUP_TIMEOUT_MS);

  beforeEach(async () => {
    const response = await http()
      .post('/projects')
      .send({ name: 'Sample project' })
      .expect(HttpStatus.CREATED);
    projectId = response.body.id;
  });

  afterEach(async () => {
    await testApp.clearDatabase();
  });

  afterAll(async () => {
    await testApp.close();
  });

  describe('POST /projects/:projectId/activities', () => {
    it('201: creates the activity in the project and returns the contract', async () => {
      const activity = await createActivity({ ...DEVELOPMENT, name: '  Development  ' });

      expectActivityContract(activity, projectId);
      expect(activity).toMatchObject(DEVELOPMENT);
    });

    it.each([
      ['BAC is 0', { budgetAtCompletion: 0 }, 'budgetAtCompletion must be a positive number'],
      [
        'BAC is negative',
        { budgetAtCompletion: -1 },
        'budgetAtCompletion must be a positive number',
      ],
      [
        'planned % is over 100',
        { plannedProgressPercent: 101 },
        'plannedProgressPercent must not be greater than 100',
      ],
      [
        'actual % is negative',
        { actualProgressPercent: -1 },
        'actualProgressPercent must not be less than 0',
      ],
      ['actual cost is negative', { actualCost: -1 }, 'actualCost must not be less than 0'],
      [
        'a number is sent as text',
        { actualCost: '100' },
        'actualCost must be a number conforming to the specified constraints',
      ],
      ['the name is blank', { name: '   ' }, 'name should not be empty'],
      ['there is an unknown field', { unexpected: true }, 'property unexpected should not exist'],
    ])('400: %s', async (_case, override, expectedMessage) => {
      const response = await http()
        .post(activitiesPath())
        .send({ ...DESIGN, ...override })
        .expect(HttpStatus.BAD_REQUEST);

      expect(response.body.message).toContain(expectedMessage);
    });

    it('400: a required field is missing', async () => {
      const withoutCost: Partial<typeof DESIGN> = { ...DESIGN };
      delete withoutCost.actualCost;

      const response = await http()
        .post(activitiesPath())
        .send(withoutCost)
        .expect(HttpStatus.BAD_REQUEST);

      expect(response.body.message).toContain(
        'actualCost must be a number conforming to the specified constraints',
      );
    });

    it('404: the project does not exist', async () => {
      const response = await http()
        .post(activitiesPath(UNKNOWN_ID))
        .send(DESIGN)
        .expect(HttpStatus.NOT_FOUND);

      expect(response.body.message).toBe(`Project ${UNKNOWN_ID} not found`);
    });

    it('400: malformed project id', async () => {
      await http().post(activitiesPath(MALFORMED_ID)).send(DESIGN).expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET /projects/:projectId/activities', () => {
    it('200: returns the worked example activities in the order they were added', async () => {
      for (const activity of [DESIGN, DEVELOPMENT, TESTING]) {
        await createActivity(activity);
      }

      const response = await http().get(activitiesPath()).expect(HttpStatus.OK);

      expect(response.body).toHaveLength(3);
      response.body.forEach((activity: Record<string, unknown>) =>
        expectActivityContract(activity, projectId),
      );
      expect(response.body.map((activity: { name: string }) => activity.name)).toEqual([
        'Design',
        'Development',
        'Testing',
      ]);
    });

    it('200: returns only the activities of that project', async () => {
      const otherProject = await http()
        .post('/projects')
        .send({ name: 'Other' })
        .expect(HttpStatus.CREATED);
      await createActivity(DESIGN, otherProject.body.id);

      const response = await http().get(activitiesPath()).expect(HttpStatus.OK);

      expect(response.body).toEqual([]);
    });

    it('404: the project does not exist', async () => {
      await http().get(activitiesPath(UNKNOWN_ID)).expect(HttpStatus.NOT_FOUND);
    });
  });

  describe('GET /projects/:projectId/activities/:activityId', () => {
    it('200: returns the activity', async () => {
      const created = await createActivity(TESTING);

      const response = await http().get(`${activitiesPath()}/${created.id}`).expect(HttpStatus.OK);

      expectActivityContract(response.body, projectId);
      expect(response.body).toEqual(created);
    });

    it('404: the activity belongs to another project', async () => {
      const otherProject = await http()
        .post('/projects')
        .send({ name: 'Other' })
        .expect(HttpStatus.CREATED);
      const created = await createActivity(TESTING);

      const response = await http()
        .get(`${activitiesPath(otherProject.body.id)}/${created.id}`)
        .expect(HttpStatus.NOT_FOUND);

      expect(response.body.message).toBe(
        `Activity ${created.id} not found in project ${otherProject.body.id}`,
      );
    });

    it('400: malformed activity id', async () => {
      await http().get(`${activitiesPath()}/${MALFORMED_ID}`).expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('PATCH /projects/:projectId/activities/:activityId', () => {
    it('200: updates only the fields sent and returns the contract', async () => {
      const created = await createActivity(DEVELOPMENT);

      const response = await http()
        .patch(`${activitiesPath()}/${created.id}`)
        .send({ actualProgressPercent: 60, actualCost: 13000 })
        .expect(HttpStatus.OK);

      expectActivityContract(response.body, projectId);
      expect(response.body).toMatchObject({
        ...DEVELOPMENT,
        id: created.id,
        actualProgressPercent: 60,
        actualCost: 13000,
      });
    });

    it('400: rejects an invalid value', async () => {
      const created = await createActivity(DEVELOPMENT);

      const response = await http()
        .patch(`${activitiesPath()}/${created.id}`)
        .send({ plannedProgressPercent: 150 })
        .expect(HttpStatus.BAD_REQUEST);

      expect(response.body.message).toContain(
        'plannedProgressPercent must not be greater than 100',
      );
    });

    it('404: unknown activity', async () => {
      await http()
        .patch(`${activitiesPath()}/${UNKNOWN_ID}`)
        .send({ actualCost: 1 })
        .expect(HttpStatus.NOT_FOUND);
    });
  });

  describe('DELETE /projects/:projectId/activities/:activityId', () => {
    it('204: deletes the activity, which is then not found', async () => {
      const created = await createActivity(DESIGN);

      const response = await http()
        .delete(`${activitiesPath()}/${created.id}`)
        .expect(HttpStatus.NO_CONTENT);

      expect(response.body).toEqual({});
      await http().get(`${activitiesPath()}/${created.id}`).expect(HttpStatus.NOT_FOUND);
    });

    it('404: unknown activity', async () => {
      await http().delete(`${activitiesPath()}/${UNKNOWN_ID}`).expect(HttpStatus.NOT_FOUND);
    });
  });
});
