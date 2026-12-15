import { HttpStatus } from '@nestjs/common';
import request from 'supertest';
import { createTestApp, TestApp } from './support/test-app';

const UNKNOWN_ID = '6b0000000000000000000000';
/** The first run downloads the MongoDB binary (about 85 MB), which can take a few minutes. */
const MONGODB_STARTUP_TIMEOUT_MS = 300_000;
/** Makes sure an earlier delete gets an earlier deletedAt than the next one. */
const DISTINCT_TIMESTAMP_DELAY_MS = 5;

const ACTIVITY = {
  name: 'Design',
  budgetAtCompletion: 10000,
  plannedProgressPercent: 100,
  actualProgressPercent: 100,
  actualCost: 9000,
};

const waitForNextTimestamp = () =>
  new Promise((resolve) => setTimeout(resolve, DISTINCT_TIMESTAMP_DELAY_MS));

describe('Soft delete and restore (integration)', () => {
  let testApp: TestApp;

  const http = () => request(testApp.app.getHttpServer());
  const projectPath = (projectId: string) => `/projects/${projectId}`;
  const activitiesPath = (projectId: string) => `${projectPath(projectId)}/activities`;
  const activityPath = (projectId: string, activityId: string) =>
    `${activitiesPath(projectId)}/${activityId}`;

  const createProject = async (name: string): Promise<string> =>
    (await http().post('/projects').send({ name }).expect(HttpStatus.CREATED)).body.id;
  const createActivity = async (projectId: string, name: string): Promise<string> =>
    (
      await http()
        .post(activitiesPath(projectId))
        .send({ ...ACTIVITY, name })
        .expect(HttpStatus.CREATED)
    ).body.id;
  const listedProjectIds = async (): Promise<string[]> =>
    (await http().get('/projects').expect(HttpStatus.OK)).body.map((p: { id: string }) => p.id);
  const listedActivityNames = async (projectId: string): Promise<string[]> =>
    (await http().get(activitiesPath(projectId)).expect(HttpStatus.OK)).body.map(
      (activity: { name: string }) => activity.name,
    );

  beforeAll(async () => {
    testApp = await createTestApp();
  }, MONGODB_STARTUP_TIMEOUT_MS);

  afterEach(async () => {
    await testApp.clearDatabase();
  });

  afterAll(async () => {
    await testApp.close();
  });

  describe('after deleting a project', () => {
    let projectId: string;

    beforeEach(async () => {
      projectId = await createProject('Deleted project');
      await createActivity(projectId, 'Design');
      await http().delete(projectPath(projectId)).expect(HttpStatus.NO_CONTENT);
    });

    it('GET by id returns 404 and the list does not include it', async () => {
      await http().get(projectPath(projectId)).expect(HttpStatus.NOT_FOUND);
      expect(await listedProjectIds()).not.toContain(projectId);
    });

    it('the document still exists in the database with deletedAt set', async () => {
      const stored = await testApp.raw.project(projectId);

      expect(stored).not.toBeNull();
      expect(stored?.name).toBe('Deleted project');
      expect(stored?.deletedAt).toBeInstanceOf(Date);
    });

    it('PATCH and a second DELETE return 404', async () => {
      await http()
        .patch(projectPath(projectId))
        .send({ name: 'Renamed' })
        .expect(HttpStatus.NOT_FOUND);
      await http().delete(projectPath(projectId)).expect(HttpStatus.NOT_FOUND);
    });

    it('creating or listing activities in it returns 404', async () => {
      await http().post(activitiesPath(projectId)).send(ACTIVITY).expect(HttpStatus.NOT_FOUND);
      await http().get(activitiesPath(projectId)).expect(HttpStatus.NOT_FOUND);
    });

    it('cascade: its activities have the same deletedAt as the project', async () => {
      const project = await testApp.raw.project(projectId);
      const activities = await testApp.raw.activitiesOfProject(projectId);

      expect(activities).toHaveLength(1);
      expect(activities[0].deletedAt).toEqual(project?.deletedAt);
    });
  });

  describe('after deleting an activity', () => {
    let projectId: string;
    let activityId: string;

    beforeEach(async () => {
      projectId = await createProject('Active project');
      activityId = await createActivity(projectId, 'Deleted activity');
      await createActivity(projectId, 'Kept activity');
      await http().delete(activityPath(projectId, activityId)).expect(HttpStatus.NO_CONTENT);
    });

    it('GET by id returns 404 and the list does not include it', async () => {
      await http().get(activityPath(projectId, activityId)).expect(HttpStatus.NOT_FOUND);
      expect(await listedActivityNames(projectId)).toEqual(['Kept activity']);
    });

    it('the document still exists in the database with deletedAt set', async () => {
      const stored = await testApp.raw.activity(activityId);

      expect(stored?.name).toBe('Deleted activity');
      expect(stored?.deletedAt).toBeInstanceOf(Date);
    });

    it('PATCH and a second DELETE return 404', async () => {
      await http()
        .patch(activityPath(projectId, activityId))
        .send({ actualCost: 1 })
        .expect(HttpStatus.NOT_FOUND);
      await http().delete(activityPath(projectId, activityId)).expect(HttpStatus.NOT_FOUND);
    });
  });

  describe('POST /projects/:id/restore', () => {
    let projectId: string;
    let deletedEarlierId: string;

    beforeEach(async () => {
      projectId = await createProject('Project to restore');
      await createActivity(projectId, 'Design');
      await createActivity(projectId, 'Development');
      deletedEarlierId = await createActivity(projectId, 'Deleted earlier');
      await http().delete(activityPath(projectId, deletedEarlierId)).expect(HttpStatus.NO_CONTENT);
      await waitForNextTimestamp();
      await http().delete(projectPath(projectId)).expect(HttpStatus.NO_CONTENT);
    });

    it('the activity deleted earlier keeps its own, earlier deletedAt', async () => {
      const project = await testApp.raw.project(projectId);
      const deletedEarlier = await testApp.raw.activity(deletedEarlierId);

      expect((deletedEarlier?.deletedAt as Date).getTime()).toBeLessThan(
        (project?.deletedAt as Date).getTime(),
      );
    });

    it('200: brings back the project and its cascade activities, not the one deleted earlier', async () => {
      const response = await http()
        .post(`${projectPath(projectId)}/restore`)
        .expect(HttpStatus.OK);

      expect(response.body).toMatchObject({ id: projectId, name: 'Project to restore' });
      await http().get(projectPath(projectId)).expect(HttpStatus.OK);
      expect(await listedProjectIds()).toContain(projectId);
      expect(await listedActivityNames(projectId)).toEqual(['Design', 'Development']);
      expect((await testApp.raw.activity(deletedEarlierId))?.deletedAt).toBeInstanceOf(Date);
      expect((await testApp.raw.project(projectId))?.deletedAt).toBeNull();
    });

    it('409: the project is not deleted', async () => {
      await http()
        .post(`${projectPath(projectId)}/restore`)
        .expect(HttpStatus.OK);

      const response = await http()
        .post(`${projectPath(projectId)}/restore`)
        .expect(HttpStatus.CONFLICT);

      expect(response.body.message).toBe(`Project ${projectId} is not deleted`);
    });

    it('404: unknown project', async () => {
      await http()
        .post(`${projectPath(UNKNOWN_ID)}/restore`)
        .expect(HttpStatus.NOT_FOUND);
    });
  });

  describe('POST /projects/:projectId/activities/:activityId/restore', () => {
    let projectId: string;
    let activityId: string;

    beforeEach(async () => {
      projectId = await createProject('Active project');
      activityId = await createActivity(projectId, 'Restore me');
    });

    it('200: restores a deleted activity of an active project', async () => {
      await http().delete(activityPath(projectId, activityId)).expect(HttpStatus.NO_CONTENT);

      const response = await http()
        .post(`${activityPath(projectId, activityId)}/restore`)
        .expect(HttpStatus.OK);

      expect(response.body).toMatchObject({ id: activityId, projectId, name: 'Restore me' });
      expect(await listedActivityNames(projectId)).toEqual(['Restore me']);
    });

    it('404: its project is deleted', async () => {
      await http().delete(projectPath(projectId)).expect(HttpStatus.NO_CONTENT);

      const response = await http()
        .post(`${activityPath(projectId, activityId)}/restore`)
        .expect(HttpStatus.NOT_FOUND);

      expect(response.body.message).toBe(`Project ${projectId} not found`);
    });

    it('409: the activity is not deleted', async () => {
      await http()
        .post(`${activityPath(projectId, activityId)}/restore`)
        .expect(HttpStatus.CONFLICT);
    });

    it('404: unknown activity', async () => {
      await http()
        .post(`${activityPath(projectId, UNKNOWN_ID)}/restore`)
        .expect(HttpStatus.NOT_FOUND);
    });
  });
});
