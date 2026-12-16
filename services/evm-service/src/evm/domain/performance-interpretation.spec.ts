import { CostStatus, ScheduleStatus, UnavailableReason } from './evm.constants';
import { availableIndicator, unavailableIndicator } from './earned-value.calculator';
import {
  interpretCostPerformance,
  interpretSchedulePerformance,
} from './performance-interpretation';

describe('interpretCostPerformance', () => {
  it.each([
    [1.2, CostStatus.UnderBudget],
    [1, CostStatus.OnBudget],
    [0.8, CostStatus.OverBudget],
    [0, CostStatus.OverBudget],
  ])('CPI %d means %s', (costPerformanceIndex, expectedStatus) => {
    expect(interpretCostPerformance(availableIndicator(costPerformanceIndex))).toBe(expectedStatus);
  });

  it('treats floating-point noise around 1 as on budget', () => {
    expect(interpretCostPerformance(availableIndicator(0.1 + 0.2 + 0.7))).toBe(CostStatus.OnBudget);
    expect(interpretCostPerformance(availableIndicator(0.9999999999))).toBe(CostStatus.OnBudget);
  });

  it('does not treat a real small deviation as on budget', () => {
    expect(interpretCostPerformance(availableIndicator(0.999))).toBe(CostStatus.OverBudget);
  });

  it('is not available when CPI cannot be calculated', () => {
    expect(interpretCostPerformance(unavailableIndicator(UnavailableReason.NoActualCost))).toBe(
      CostStatus.NotAvailable,
    );
  });
});

describe('interpretSchedulePerformance', () => {
  it.each([
    [1.5, ScheduleStatus.AheadOfSchedule],
    [1, ScheduleStatus.OnSchedule],
    [0.8, ScheduleStatus.BehindSchedule],
  ])('SPI %d means %s', (schedulePerformanceIndex, expectedStatus) => {
    expect(interpretSchedulePerformance(availableIndicator(schedulePerformanceIndex))).toBe(
      expectedStatus,
    );
  });

  it('is not available when SPI cannot be calculated', () => {
    expect(
      interpretSchedulePerformance(unavailableIndicator(UnavailableReason.NoPlannedValue)),
    ).toBe(ScheduleStatus.NotAvailable);
  });
});
