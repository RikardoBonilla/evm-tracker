import { DESIGN, DEVELOPMENT, TESTING } from '../../../test/fixtures/worked-example.fixture';
import { CostStatus, ScheduleStatus, UnavailableReason } from './evm.constants';
import {
  calculateBaseValues,
  calculatePerformanceIndicators,
  sumBaseValues,
} from './earned-value.calculator';
import { ActivityInput } from './evm.types';

function indicatorsFor(activity: ActivityInput) {
  return calculatePerformanceIndicators(calculateBaseValues(activity));
}

describe('calculateBaseValues', () => {
  it('calculates PV and EV as a percentage of BAC', () => {
    expect(calculateBaseValues(DEVELOPMENT)).toEqual({
      budgetAtCompletion: 20000,
      plannedValue: 10000,
      earnedValue: 8000,
      actualCost: 10000,
    });
  });

  it('gives exact results for whole-number inputs, without floating-point noise', () => {
    expect(calculateBaseValues(DEVELOPMENT).earnedValue).toBe(8000);
  });
});

describe('sumBaseValues', () => {
  it('adds BAC, PV, EV and AC of every activity', () => {
    const totals = sumBaseValues([DESIGN, DEVELOPMENT, TESTING].map(calculateBaseValues));

    expect(totals).toEqual({
      budgetAtCompletion: 40000,
      plannedValue: 22000,
      earnedValue: 21000,
      actualCost: 21500,
    });
  });

  it('returns zeros for an empty list', () => {
    expect(sumBaseValues([])).toEqual({
      budgetAtCompletion: 0,
      plannedValue: 0,
      earnedValue: 0,
      actualCost: 0,
    });
  });
});

describe('calculatePerformanceIndicators — worked example', () => {
  it('Design: finished on time and under budget', () => {
    const indicators = indicatorsFor(DESIGN);

    expect(indicators.costVariance).toBe(1000);
    expect(indicators.scheduleVariance).toBe(0);
    expect(indicators.costPerformanceIndex.value).toBeCloseTo(1.1111, 4);
    expect(indicators.schedulePerformanceIndex.value).toBe(1);
    expect(indicators.estimateAtCompletion.value).toBeCloseTo(9000, 6);
    expect(indicators.varianceAtCompletion.value).toBeCloseTo(1000, 6);
    expect(indicators.costStatus).toBe(CostStatus.UnderBudget);
    expect(indicators.scheduleStatus).toBe(ScheduleStatus.OnSchedule);
  });

  it('Development: behind schedule and over budget', () => {
    const indicators = indicatorsFor(DEVELOPMENT);

    expect(indicators.costVariance).toBe(-2000);
    expect(indicators.scheduleVariance).toBe(-2000);
    expect(indicators.costPerformanceIndex.value).toBe(0.8);
    expect(indicators.schedulePerformanceIndex.value).toBe(0.8);
    expect(indicators.estimateAtCompletion.value).toBe(25000);
    expect(indicators.varianceAtCompletion.value).toBe(-5000);
    expect(indicators.costStatus).toBe(CostStatus.OverBudget);
    expect(indicators.scheduleStatus).toBe(ScheduleStatus.BehindSchedule);
  });

  it('Testing: ahead of schedule and under budget', () => {
    const indicators = indicatorsFor(TESTING);

    expect(indicators.costVariance).toBe(500);
    expect(indicators.scheduleVariance).toBe(1000);
    expect(indicators.costPerformanceIndex.value).toBeCloseTo(1.2, 10);
    expect(indicators.schedulePerformanceIndex.value).toBe(1.5);
    expect(indicators.estimateAtCompletion.value).toBeCloseTo(8333.33, 2);
    expect(indicators.varianceAtCompletion.value).toBeCloseTo(1666.67, 2);
    expect(indicators.costStatus).toBe(CostStatus.UnderBudget);
    expect(indicators.scheduleStatus).toBe(ScheduleStatus.AheadOfSchedule);
  });
});

describe('calculatePerformanceIndicators — edge cases', () => {
  const baseActivity: ActivityInput = {
    name: 'Edge case',
    budgetAtCompletion: 10000,
    plannedProgressPercent: 50,
    actualProgressPercent: 50,
    actualCost: 5000,
  };

  it('AC = 0: CPI, EAC and VAC are null with NO_ACTUAL_COST; CV and SPI still calculated', () => {
    const indicators = indicatorsFor({ ...baseActivity, actualCost: 0 });

    expect(indicators.costPerformanceIndex).toEqual({
      value: null,
      unavailableReason: UnavailableReason.NoActualCost,
    });
    expect(indicators.estimateAtCompletion.unavailableReason).toBe(UnavailableReason.NoActualCost);
    expect(indicators.varianceAtCompletion.unavailableReason).toBe(UnavailableReason.NoActualCost);
    expect(indicators.costStatus).toBe(CostStatus.NotAvailable);
    expect(indicators.costVariance).toBe(5000);
    expect(indicators.schedulePerformanceIndex.value).toBe(1);
  });

  it('PV = 0: SPI is null with NO_PLANNED_VALUE; SV and CPI still calculated', () => {
    const indicators = indicatorsFor({
      ...baseActivity,
      plannedProgressPercent: 0,
      actualProgressPercent: 10,
      actualCost: 500,
    });

    expect(indicators.schedulePerformanceIndex).toEqual({
      value: null,
      unavailableReason: UnavailableReason.NoPlannedValue,
    });
    expect(indicators.scheduleStatus).toBe(ScheduleStatus.NotAvailable);
    expect(indicators.scheduleVariance).toBe(1000);
    expect(indicators.costPerformanceIndex.value).toBe(2);
  });

  it('progress = 0 with cost: CPI is a real 0 (over budget); EAC and VAC are null with NO_EARNED_VALUE', () => {
    const indicators = indicatorsFor({
      ...baseActivity,
      plannedProgressPercent: 30,
      actualProgressPercent: 0,
      actualCost: 1000,
    });

    expect(indicators.costPerformanceIndex).toEqual({ value: 0, unavailableReason: null });
    expect(indicators.costStatus).toBe(CostStatus.OverBudget);
    expect(indicators.schedulePerformanceIndex.value).toBe(0);
    expect(indicators.scheduleStatus).toBe(ScheduleStatus.BehindSchedule);
    expect(indicators.estimateAtCompletion).toEqual({
      value: null,
      unavailableReason: UnavailableReason.NoEarnedValue,
    });
    expect(indicators.varianceAtCompletion.unavailableReason).toBe(UnavailableReason.NoEarnedValue);
  });

  it('not started (nothing planned, done or spent): CPI and SPI are both null', () => {
    const indicators = indicatorsFor({
      ...baseActivity,
      plannedProgressPercent: 0,
      actualProgressPercent: 0,
      actualCost: 0,
    });

    expect(indicators.costPerformanceIndex.unavailableReason).toBe(UnavailableReason.NoActualCost);
    expect(indicators.schedulePerformanceIndex.unavailableReason).toBe(
      UnavailableReason.NoPlannedValue,
    );
    expect(indicators.costVariance).toBe(0);
    expect(indicators.scheduleVariance).toBe(0);
  });
});
