import { PerformanceIndicators } from '../api/api.types';
import { summaryMetrics } from './summary-metrics';

const indicator = (value: number) => ({ value, unavailableReason: null });

const WORKED_EXAMPLE_PROJECT: PerformanceIndicators = {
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

describe('summaryMetrics', () => {
  it('formats the worked example and colors only the variances', () => {
    const metrics = summaryMetrics(WORKED_EXAMPLE_PROJECT);

    expect(metrics.map(({ label, value, tone }) => [label, value, tone])).toEqual([
      ['BAC', '40,000', undefined],
      ['PV', '22,000', undefined],
      ['EV', '21,000', undefined],
      ['AC', '21,500', undefined],
      ['CV', '-500', 'bad'],
      ['SV', '-1,000', 'bad'],
      ['EAC', '40,952.38', undefined],
      ['VAC', '-952.38', 'bad'],
    ]);
  });

  it('shows EAC and VAC as not available when they cannot be calculated', () => {
    const unavailable = { value: null, unavailableReason: 'NO_EARNED_VALUE' as const };
    const metrics = summaryMetrics({
      ...WORKED_EXAMPLE_PROJECT,
      estimateAtCompletion: unavailable,
      varianceAtCompletion: unavailable,
    });

    expect(metrics.slice(-2).map(({ value, tone }) => [value, tone])).toEqual([
      ['—', undefined],
      ['—', 'unavailable'],
    ]);
  });
});
