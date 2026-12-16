import { PERCENT_SCALE, UnavailableReason } from './evm.constants';
import { ActivityInput, BaseValues, Indicator, PerformanceIndicators } from './evm.types';
import {
  interpretCostPerformance,
  interpretSchedulePerformance,
} from './performance-interpretation';

const EMPTY_BASE_VALUES: Readonly<BaseValues> = {
  budgetAtCompletion: 0,
  plannedValue: 0,
  earnedValue: 0,
  actualCost: 0,
};

export function availableIndicator(value: number): Indicator {
  return { value, unavailableReason: null };
}

export function unavailableIndicator(reason: UnavailableReason): Indicator {
  return { value: null, unavailableReason: reason };
}

/** Multiplies before dividing so whole-number inputs give exact results (40% of 20,000 = 8,000). */
function percentOf(amount: number, percent: number): number {
  return (amount * percent) / PERCENT_SCALE;
}

function divideOrUnavailable(
  numerator: number,
  denominator: number,
  reasonWhenZero: UnavailableReason,
): Indicator {
  return denominator === 0
    ? unavailableIndicator(reasonWhenZero)
    : availableIndicator(numerator / denominator);
}

/** PV = planned % × BAC · EV = completed % × BAC */
export function calculateBaseValues(activity: ActivityInput): BaseValues {
  return {
    budgetAtCompletion: activity.budgetAtCompletion,
    plannedValue: percentOf(activity.budgetAtCompletion, activity.plannedProgressPercent),
    earnedValue: percentOf(activity.budgetAtCompletion, activity.actualProgressPercent),
    actualCost: activity.actualCost,
  };
}

/** Project totals are sums of the base values, never averages of the activity ratios. */
export function sumBaseValues(baseValuesList: BaseValues[]): BaseValues {
  return baseValuesList.reduce(
    (total, current) => ({
      budgetAtCompletion: total.budgetAtCompletion + current.budgetAtCompletion,
      plannedValue: total.plannedValue + current.plannedValue,
      earnedValue: total.earnedValue + current.earnedValue,
      actualCost: total.actualCost + current.actualCost,
    }),
    { ...EMPTY_BASE_VALUES },
  );
}

/** EAC = BAC / CPI. Not available when CPI is unavailable, or 0 (nothing earned yet). */
function calculateEstimateAtCompletion(
  budgetAtCompletion: number,
  costPerformanceIndex: Indicator,
): Indicator {
  if (costPerformanceIndex.value === null) {
    return unavailableIndicator(costPerformanceIndex.unavailableReason);
  }
  return divideOrUnavailable(
    budgetAtCompletion,
    costPerformanceIndex.value,
    UnavailableReason.NoEarnedValue,
  );
}

/** VAC = BAC − EAC. Not available when EAC is not. */
function calculateVarianceAtCompletion(
  budgetAtCompletion: number,
  estimateAtCompletion: Indicator,
): Indicator {
  if (estimateAtCompletion.value === null) {
    return unavailableIndicator(estimateAtCompletion.unavailableReason);
  }
  return availableIndicator(budgetAtCompletion - estimateAtCompletion.value);
}

/** CV, SV, CPI, SPI, EAC, VAC and the CPI/SPI interpretation, from the base values. */
export function calculatePerformanceIndicators(baseValues: BaseValues): PerformanceIndicators {
  const { budgetAtCompletion, plannedValue, earnedValue, actualCost } = baseValues;
  const costPerformanceIndex = divideOrUnavailable(
    earnedValue,
    actualCost,
    UnavailableReason.NoActualCost,
  );
  const schedulePerformanceIndex = divideOrUnavailable(
    earnedValue,
    plannedValue,
    UnavailableReason.NoPlannedValue,
  );
  const estimateAtCompletion = calculateEstimateAtCompletion(
    budgetAtCompletion,
    costPerformanceIndex,
  );

  return {
    ...baseValues,
    costVariance: earnedValue - actualCost,
    scheduleVariance: earnedValue - plannedValue,
    costPerformanceIndex,
    schedulePerformanceIndex,
    estimateAtCompletion,
    varianceAtCompletion: calculateVarianceAtCompletion(budgetAtCompletion, estimateAtCompletion),
    costStatus: interpretCostPerformance(costPerformanceIndex),
    scheduleStatus: interpretSchedulePerformance(schedulePerformanceIndex),
  };
}
