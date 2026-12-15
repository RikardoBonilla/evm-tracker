import { HttpStatus, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { WORKED_EXAMPLE_ACTIVITIES } from './fixtures/worked-example.fixture';

const EVALUATE_PATH = '/evm/evaluate';

const PERFORMANCE_INDICATOR_KEYS = [
  'budgetAtCompletion',
  'plannedValue',
  'earnedValue',
  'actualCost',
  'costVariance',
  'scheduleVariance',
  'costPerformanceIndex',
  'schedulePerformanceIndex',
  'estimateAtCompletion',
  'varianceAtCompletion',
  'costStatus',
  'scheduleStatus',
].sort();

const RATIO_KEYS = [
  'costPerformanceIndex',
  'schedulePerformanceIndex',
  'estimateAtCompletion',
  'varianceAtCompletion',
];

/** Checks the shape every activity and project result must have, whatever the values are. */
function expectPerformanceIndicatorsContract(result: Record<string, unknown>): void {
  for (const key of ['budgetAtCompletion', 'plannedValue', 'earnedValue', 'actualCost']) {
    expect(typeof result[key]).toBe('number');
  }
  expect(typeof result.costVariance).toBe('number');
  expect(typeof result.scheduleVariance).toBe('number');
  for (const key of RATIO_KEYS) {
    expect(Object.keys(result[key] as object).sort()).toEqual(['unavailableReason', 'value']);
  }
  expect(['UNDER_BUDGET', 'ON_BUDGET', 'OVER_BUDGET', 'NOT_AVAILABLE']).toContain(
    result.costStatus,
  );
  expect(['AHEAD_OF_SCHEDULE', 'ON_SCHEDULE', 'BEHIND_SCHEDULE', 'NOT_AVAILABLE']).toContain(
    result.scheduleStatus,
  );
}

describe('POST /evm/evaluate (integration)', () => {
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

  it('200: returns the response contract with the worked example values', async () => {
    const response = await request(app.getHttpServer())
      .post(EVALUATE_PATH)
      .send({ activities: WORKED_EXAMPLE_ACTIVITIES })
      .expect(HttpStatus.OK)
      .expect('Content-Type', /json/);

    const { activities, project } = response.body;

    expect(Object.keys(response.body).sort()).toEqual(['activities', 'project']);
    expect(activities).toHaveLength(3);
    for (const activity of activities) {
      expect(Object.keys(activity).sort()).toEqual([...PERFORMANCE_INDICATOR_KEYS, 'name'].sort());
      expectPerformanceIndicatorsContract(activity);
    }
    expect(Object.keys(project).sort()).toEqual(PERFORMANCE_INDICATOR_KEYS);
    expectPerformanceIndicatorsContract(project);

    expect(project).toMatchObject({
      plannedValue: 22000,
      earnedValue: 21000,
      actualCost: 21500,
      costPerformanceIndex: { value: 0.98, unavailableReason: null },
      schedulePerformanceIndex: { value: 0.95, unavailableReason: null },
      estimateAtCompletion: { value: 40952.38, unavailableReason: null },
      varianceAtCompletion: { value: -952.38, unavailableReason: null },
      costStatus: 'OVER_BUDGET',
      scheduleStatus: 'BEHIND_SCHEDULE',
    });
  });

  it('200: no activities returns null ratios with NO_ACTIVITIES', async () => {
    const response = await request(app.getHttpServer())
      .post(EVALUATE_PATH)
      .send({ activities: [] })
      .expect(HttpStatus.OK);

    expectPerformanceIndicatorsContract(response.body.project);
    expect(response.body.project.costPerformanceIndex).toEqual({
      value: null,
      unavailableReason: 'NO_ACTIVITIES',
    });
  });

  it('400: rejects negative values, percentages over 100 and unknown fields', async () => {
    const response = await request(app.getHttpServer())
      .post(EVALUATE_PATH)
      .send({
        activities: [
          {
            name: 'Invalid',
            budgetAtCompletion: -1,
            plannedProgressPercent: 120,
            actualProgressPercent: 50,
            actualCost: -100,
            unexpectedField: true,
          },
        ],
      })
      .expect(HttpStatus.BAD_REQUEST);

    expect(response.body.statusCode).toBe(HttpStatus.BAD_REQUEST);
    expect(response.body.message).toEqual(
      expect.arrayContaining([
        'activities.0.budgetAtCompletion must be a positive number',
        'activities.0.plannedProgressPercent must not be greater than 100',
        'activities.0.actualCost must not be less than 0',
        'activities.0.property unexpectedField should not exist',
      ]),
    );
  });

  it('400: rejects a body without the activities list', async () => {
    await request(app.getHttpServer()).post(EVALUATE_PATH).send({}).expect(HttpStatus.BAD_REQUEST);
  });
});
