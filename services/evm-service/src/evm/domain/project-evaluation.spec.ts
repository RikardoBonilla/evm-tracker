import {
  DEVELOPMENT,
  EXPECTED_PROJECT,
  WORKED_EXAMPLE_ACTIVITIES,
} from '../../../test/fixtures/worked-example.fixture';
import { CostStatus, ScheduleStatus, UnavailableReason } from './evm.constants';
import { evaluateProject } from './project-evaluation';

describe('evaluateProject — worked example', () => {
  const evaluation = evaluateProject(WORKED_EXAMPLE_ACTIVITIES);

  it('returns one evaluation per activity, in input order, with its name', () => {
    expect(evaluation.activities.map((activity) => activity.name)).toEqual([
      'Design',
      'Development',
      'Testing',
    ]);
  });

  it('calculates project totals from the summed base values', () => {
    const { project } = evaluation;

    expect(project.budgetAtCompletion).toBe(EXPECTED_PROJECT.budgetAtCompletion);
    expect(project.plannedValue).toBe(EXPECTED_PROJECT.plannedValue);
    expect(project.earnedValue).toBe(EXPECTED_PROJECT.earnedValue);
    expect(project.actualCost).toBe(EXPECTED_PROJECT.actualCost);
    expect(project.costVariance).toBe(EXPECTED_PROJECT.costVariance);
    expect(project.scheduleVariance).toBe(EXPECTED_PROJECT.scheduleVariance);
    expect(project.costPerformanceIndex.value).toBeCloseTo(0.9767, 4);
    expect(project.schedulePerformanceIndex.value).toBeCloseTo(0.9545, 4);
    expect(project.estimateAtCompletion.value).toBeCloseTo(40952.38, 2);
    expect(project.varianceAtCompletion.value).toBeCloseTo(-952.38, 2);
  });

  it('reports the project as slightly over budget and behind schedule', () => {
    expect(evaluation.project.costStatus).toBe(CostStatus.OverBudget);
    expect(evaluation.project.scheduleStatus).toBe(ScheduleStatus.BehindSchedule);
  });

  it('does not average the activity CPIs (that would wrongly say under budget)', () => {
    const activityIndexes = evaluation.activities.map(
      (activity) => activity.costPerformanceIndex.value ?? 0,
    );
    const averageOfActivityIndexes =
      activityIndexes.reduce((sum, index) => sum + index, 0) / activityIndexes.length;

    expect(averageOfActivityIndexes).toBeGreaterThan(1);
    expect(evaluation.project.costPerformanceIndex.value).toBeLessThan(1);
  });
});

describe('evaluateProject — edge cases', () => {
  it('no activities: totals are 0 and every ratio is null with NO_ACTIVITIES', () => {
    const evaluation = evaluateProject([]);
    const noActivities = { value: null, unavailableReason: UnavailableReason.NoActivities };

    expect(evaluation.activities).toEqual([]);
    expect(evaluation.project).toEqual({
      budgetAtCompletion: 0,
      plannedValue: 0,
      earnedValue: 0,
      actualCost: 0,
      costVariance: 0,
      scheduleVariance: 0,
      costPerformanceIndex: noActivities,
      schedulePerformanceIndex: noActivities,
      estimateAtCompletion: noActivities,
      varianceAtCompletion: noActivities,
      costStatus: CostStatus.NotAvailable,
      scheduleStatus: ScheduleStatus.NotAvailable,
    });
  });

  it('one activity with AC = 0 does not block the project CPI when others have cost', () => {
    const evaluation = evaluateProject([
      DEVELOPMENT,
      { ...DEVELOPMENT, name: 'No cost yet', actualCost: 0 },
    ]);

    expect(evaluation.activities[1].costPerformanceIndex.value).toBeNull();
    expect(evaluation.project.costPerformanceIndex.value).toBe(16000 / 10000);
  });
});
