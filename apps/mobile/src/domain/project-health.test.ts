import { CostStatus, PerformanceIndicators, ScheduleStatus } from '../api/api.types';
import { projectHealth } from './project-health';

const noActivities = { value: null, unavailableReason: 'NO_ACTIVITIES' as const };

function project(
  costStatus: CostStatus,
  scheduleStatus: ScheduleStatus,
  overrides: Partial<PerformanceIndicators> = {},
): PerformanceIndicators {
  return {
    costPerformanceIndex: { value: 1, unavailableReason: null },
    schedulePerformanceIndex: { value: 1, unavailableReason: null },
    costStatus,
    scheduleStatus,
    ...overrides,
  } as PerformanceIndicators;
}

describe('projectHealth', () => {
  it('the worked example (CPI 0.98, SPI 0.95) needs attention, and says why', () => {
    expect(projectHealth(project('OVER_BUDGET', 'BEHIND_SCHEDULE'))).toEqual({
      tone: 'bad',
      headline: 'Needs attention',
      detail: 'Over budget · Behind schedule',
    });
  });

  it('one bad index is enough to need attention', () => {
    expect(projectHealth(project('UNDER_BUDGET', 'BEHIND_SCHEDULE')).tone).toBe('bad');
    expect(projectHealth(project('OVER_BUDGET', 'NOT_AVAILABLE')).tone).toBe('bad');
  });

  it('is on track only when both indices are good', () => {
    expect(projectHealth(project('UNDER_BUDGET', 'ON_SCHEDULE'))).toEqual({
      tone: 'good',
      headline: 'On track',
      detail: 'Under budget · On schedule',
    });
  });

  it('with no data at all, it says why', () => {
    const empty = project('NOT_AVAILABLE', 'NOT_AVAILABLE', {
      costPerformanceIndex: noActivities,
      schedulePerformanceIndex: noActivities,
    });

    expect(projectHealth(empty)).toEqual({
      tone: 'unavailable',
      headline: 'Not enough data yet',
      detail: 'No activities yet',
    });
  });

  it('uses the SPI reason when only SPI has one', () => {
    const noPlan = project('NOT_AVAILABLE', 'NOT_AVAILABLE', {
      costPerformanceIndex: { value: null, unavailableReason: null },
      schedulePerformanceIndex: { value: null, unavailableReason: 'NO_PLANNED_VALUE' },
    });

    expect(projectHealth(noPlan).detail).toBe('Nothing planned yet (PV is 0)');
  });

  it('one good and one unknown index is only partly measured, never "on track"', () => {
    expect(projectHealth(project('NOT_AVAILABLE', 'ON_SCHEDULE'))).toEqual({
      tone: 'unavailable',
      headline: 'Partly measured',
      detail: 'Cost not measurable yet · On schedule',
    });
  });
});
