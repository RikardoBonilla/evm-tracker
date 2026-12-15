import { HttpStatus } from '@nestjs/common';
import request from 'supertest';
import {
  FakeEvmService,
  RunningService,
  startFakeEvmService,
  startSilentService,
  unreachableUrl,
} from './support/evm-service';
import { createTestApp, TestApp } from './support/test-app';

const UNKNOWN_ID = '6b0000000000000000000000';
/** The first run downloads the MongoDB binary (about 85 MB), which can take a few minutes. */
const MONGODB_STARTUP_TIMEOUT_MS = 300_000;
/** Short, so the timeout test does not slow the suite down. */
const SHORT_EVM_TIMEOUT_MS = 300;

/** The worked example: 3 activities, one on track, one behind and over budget, one ahead. */
const WORKED_EXAMPLE = [
  {
    name: 'Design',
    budgetAtCompletion: 10000,
    plannedProgressPercent: 100,
    actualProgressPercent: 100,
    actualCost: 9000,
  },
  {
    name: 'Development',
    budgetAtCompletion: 20000,
    plannedProgressPercent: 50,
    actualProgressPercent: 40,
    actualCost: 10000,
  },
  {
    name: 'Testing',
    budgetAtCompletion: 10000,
    plannedProgressPercent: 20,
    actualProgressPercent: 30,
    actualCost: 2500,
  },
];

const indicator = (value: number) => ({ value, unavailableReason: null });
const notAvailable = { value: null, unavailableReason: 'NO_ACTIVITIES' };

/** What evm-service calculates for each activity of the worked example (see its own tests). */
const WORKED_EXAMPLE_RESULTS: Record<string, object> = {
  Design: {
    name: 'Design',
    budgetAtCompletion: 10000,
    plannedValue: 10000,
    earnedValue: 10000,
    actualCost: 9000,
    costVariance: 1000,
    scheduleVariance: 0,
    costPerformanceIndex: indicator(1.11),
    schedulePerformanceIndex: indicator(1),
    estimateAtCompletion: indicator(9000),
    varianceAtCompletion: indicator(1000),
    costStatus: 'UNDER_BUDGET',
    scheduleStatus: 'ON_SCHEDULE',
  },
  Development: {
    name: 'Development',
    budgetAtCompletion: 20000,
    plannedValue: 10000,
    earnedValue: 8000,
    actualCost: 10000,
    costVariance: -2000,
    scheduleVariance: -2000,
    costPerformanceIndex: indicator(0.8),
    schedulePerformanceIndex: indicator(0.8),
    estimateAtCompletion: indicator(25000),
    varianceAtCompletion: indicator(-5000),
    costStatus: 'OVER_BUDGET',
    scheduleStatus: 'BEHIND_SCHEDULE',
  },
  Testing: {
    name: 'Testing',
    budgetAtCompletion: 10000,
    plannedValue: 2000,
    earnedValue: 3000,
    actualCost: 2500,
    costVariance: 500,
    scheduleVariance: 1000,
    costPerformanceIndex: indicator(1.2),
    schedulePerformanceIndex: indicator(1.5),
    estimateAtCompletion: indicator(8333.33),
    varianceAtCompletion: indicator(1666.67),
    costStatus: 'UNDER_BUDGET',
    scheduleStatus: 'AHEAD_OF_SCHEDULE',
  },
};

const WORKED_EXAMPLE_PROJECT = {
  budgetAtCompletion: 40000,
  plannedValue: 22000,
  earnedValue: 21000,
  actualCost: 21500,
  costVariance: -500,
  scheduleVariance: -1000,
  costPerformanceIndex: indicator(0.98),
  schedulePerformanceIndex: indicator(0.95),
  estimateAtCompletion: indicator(40952.38),
  varianceAtCompletion: indicator(-952.38),
  costStatus: 'OVER_BUDGET',
  scheduleStatus: 'BEHIND_SCHEDULE',
};

const NO_ACTIVITIES_PROJECT = {
  budgetAtCompletion: 0,
  plannedValue: 0,
  earnedValue: 0,
  actualCost: 0,
  costVariance: 0,
  scheduleVariance: 0,
  costPerformanceIndex: notAvailable,
  schedulePerformanceIndex: notAvailable,
  estimateAtCompletion: notAvailable,
  varianceAtCompletion: notAvailable,
  costStatus: 'NOT_AVAILABLE',
  scheduleStatus: 'NOT_AVAILABLE',
};

/** Answers like evm-service would for any subset of the worked example. */
function evaluateWorkedExample(body: unknown) {
  const { activities } = body as { activities: { name: string }[] };
  return {
    activities: activities.map(({ name }) => WORKED_EXAMPLE_RESULTS[name]),
    project: activities.length === 0 ? NO_ACTIVITIES_PROJECT : WORKED_EXAMPLE_PROJECT,
  };
}

describe('GET /projects/:projectId/indicators (integration)', () => {
  const indicatorsPath = (projectId: string) => `/projects/${projectId}/indicators`;

  const createProjectWith = async (testApp: TestApp, activities: object[]): Promise<string> => {
    const http = () => request(testApp.app.getHttpServer());
    const projectId = (
      await http().post('/projects').send({ name: 'Website' }).expect(HttpStatus.CREATED)
    ).body.id;
    for (const activity of activities) {
      await http()
        .post(`/projects/${projectId}/activities`)
        .send(activity)
        .expect(HttpStatus.CREATED);
    }
    return projectId;
  };

  describe('with evm-service running', () => {
    let evmService: FakeEvmService;
    let testApp: TestApp;
    const http = () => request(testApp.app.getHttpServer());
    const activityIdsOf = async (projectId: string): Promise<string[]> =>
      (await http().get(`/projects/${projectId}/activities`).expect(HttpStatus.OK)).body.map(
        (activity: { id: string }) => activity.id,
      );

    beforeAll(async () => {
      evmService = await startFakeEvmService(evaluateWorkedExample);
      testApp = await createTestApp({ evmServiceUrl: evmService.url });
    }, MONGODB_STARTUP_TIMEOUT_MS);

    afterEach(async () => {
      evmService.requests.length = 0;
      await testApp.clearDatabase();
    });

    afterAll(async () => {
      await testApp.close();
      await evmService.close();
    });

    it('200: sends the worked example to evm-service and returns its indicators', async () => {
      const projectId = await createProjectWith(testApp, WORKED_EXAMPLE);
      const [designId, developmentId, testingId] = await activityIdsOf(projectId);

      const response = await http().get(indicatorsPath(projectId)).expect(HttpStatus.OK);

      expect(evmService.requests).toEqual([
        { method: 'POST', path: '/evm/evaluate', body: { activities: WORKED_EXAMPLE } },
      ]);
      expect(response.body).toEqual({
        projectId,
        activities: [
          { activityId: designId, ...WORKED_EXAMPLE_RESULTS.Design },
          { activityId: developmentId, ...WORKED_EXAMPLE_RESULTS.Development },
          { activityId: testingId, ...WORKED_EXAMPLE_RESULTS.Testing },
        ],
        project: WORKED_EXAMPLE_PROJECT,
      });
    });

    it('200: a deleted activity is not sent to evm-service', async () => {
      const projectId = await createProjectWith(testApp, WORKED_EXAMPLE);
      const [designId] = await activityIdsOf(projectId);
      await http()
        .delete(`/projects/${projectId}/activities/${designId}`)
        .expect(HttpStatus.NO_CONTENT);

      const response = await http().get(indicatorsPath(projectId)).expect(HttpStatus.OK);

      expect(evmService.requests[0].body).toEqual({ activities: WORKED_EXAMPLE.slice(1) });
      expect(response.body.activities.map((a: { name: string }) => a.name)).toEqual([
        'Development',
        'Testing',
      ]);
    });

    it('200: a project without activities sends an empty list (NO_ACTIVITIES)', async () => {
      const projectId = await createProjectWith(testApp, []);

      const response = await http().get(indicatorsPath(projectId)).expect(HttpStatus.OK);

      expect(evmService.requests[0].body).toEqual({ activities: [] });
      expect(response.body).toEqual({ projectId, activities: [], project: NO_ACTIVITIES_PROJECT });
    });

    it('404: the project does not exist, and evm-service is not called', async () => {
      const response = await http().get(indicatorsPath(UNKNOWN_ID)).expect(HttpStatus.NOT_FOUND);

      expect(response.body.message).toBe(`Project ${UNKNOWN_ID} not found`);
      expect(evmService.requests).toEqual([]);
    });

    it('404: the project is deleted', async () => {
      const projectId = await createProjectWith(testApp, WORKED_EXAMPLE);
      await http().delete(`/projects/${projectId}`).expect(HttpStatus.NO_CONTENT);

      await http().get(indicatorsPath(projectId)).expect(HttpStatus.NOT_FOUND);
      expect(evmService.requests).toEqual([]);
    });

    it('400: the project id is not a valid ObjectId', async () => {
      await http().get(indicatorsPath('not-an-id')).expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('with evm-service down', () => {
    let testApp: TestApp;

    beforeAll(async () => {
      testApp = await createTestApp({ evmServiceUrl: await unreachableUrl() });
    }, MONGODB_STARTUP_TIMEOUT_MS);

    afterAll(async () => {
      await testApp.close();
    });

    it('503 with a clear message', async () => {
      const projectId = await createProjectWith(testApp, WORKED_EXAMPLE);

      const response = await request(testApp.app.getHttpServer())
        .get(indicatorsPath(projectId))
        .expect(HttpStatus.SERVICE_UNAVAILABLE);

      expect(response.body).toEqual({
        statusCode: HttpStatus.SERVICE_UNAVAILABLE,
        error: 'Service Unavailable',
        message: 'evm-service is not available',
      });
    });
  });

  describe('with evm-service not answering in time', () => {
    let silentService: RunningService;
    let testApp: TestApp;

    beforeAll(async () => {
      silentService = await startSilentService();
      testApp = await createTestApp({
        evmServiceUrl: silentService.url,
        evmServiceTimeoutMs: SHORT_EVM_TIMEOUT_MS,
      });
    }, MONGODB_STARTUP_TIMEOUT_MS);

    afterAll(async () => {
      await testApp.close();
      await silentService.close();
    });

    it('503 once the timeout is reached', async () => {
      const projectId = await createProjectWith(testApp, WORKED_EXAMPLE);

      const response = await request(testApp.app.getHttpServer())
        .get(indicatorsPath(projectId))
        .expect(HttpStatus.SERVICE_UNAVAILABLE);

      expect(response.body.message).toBe(
        `evm-service did not respond within ${SHORT_EVM_TIMEOUT_MS} ms`,
      );
    });
  });
});
