import { ActivityInput } from '../../src/evm/domain/evm.types';

/**
 * The 3-activity example calculated by hand while learning EVM.
 * Expected values were calculated on paper, not produced by the code under test.
 */
export const DESIGN: ActivityInput = {
  name: 'Design',
  budgetAtCompletion: 10000,
  plannedProgressPercent: 100,
  actualProgressPercent: 100,
  actualCost: 9000,
};

export const DEVELOPMENT: ActivityInput = {
  name: 'Development',
  budgetAtCompletion: 20000,
  plannedProgressPercent: 50,
  actualProgressPercent: 40,
  actualCost: 10000,
};

export const TESTING: ActivityInput = {
  name: 'Testing',
  budgetAtCompletion: 10000,
  plannedProgressPercent: 20,
  actualProgressPercent: 30,
  actualCost: 2500,
};

export const WORKED_EXAMPLE_ACTIVITIES: ActivityInput[] = [DESIGN, DEVELOPMENT, TESTING];

/** Project totals: BAC 40,000 · PV 22,000 · EV 21,000 · AC 21,500 */
export const EXPECTED_PROJECT = {
  budgetAtCompletion: 40000,
  plannedValue: 22000,
  earnedValue: 21000,
  actualCost: 21500,
  costVariance: -500,
  scheduleVariance: -1000,
  costPerformanceIndex: 21000 / 21500, // 0.9767
  schedulePerformanceIndex: 21000 / 22000, // 0.9545
  estimateAtCompletion: 40000 / (21000 / 21500), // 40,952.38
  varianceAtCompletion: 40000 - 40000 / (21000 / 21500), // -952.38
};
