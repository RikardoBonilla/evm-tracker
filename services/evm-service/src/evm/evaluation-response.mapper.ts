import { Indicator, PerformanceIndicators, ProjectEvaluation } from './domain/evm.types';

/** Calculations keep every decimal; values are rounded only here, when building the response. */
export const RESPONSE_DECIMAL_PLACES = 2;
const DECIMAL_BASE = 10;
const ROUNDING_FACTOR = DECIMAL_BASE ** RESPONSE_DECIMAL_PLACES;

export function roundForResponse(value: number): number {
  return Math.round((value + Number.EPSILON) * ROUNDING_FACTOR) / ROUNDING_FACTOR;
}

function roundIndicator(indicator: Indicator): Indicator {
  return indicator.value === null
    ? indicator
    : { value: roundForResponse(indicator.value), unavailableReason: null };
}

function roundPerformanceIndicators<Indicators extends PerformanceIndicators>(
  indicators: Indicators,
): Indicators {
  return {
    ...indicators,
    budgetAtCompletion: roundForResponse(indicators.budgetAtCompletion),
    plannedValue: roundForResponse(indicators.plannedValue),
    earnedValue: roundForResponse(indicators.earnedValue),
    actualCost: roundForResponse(indicators.actualCost),
    costVariance: roundForResponse(indicators.costVariance),
    scheduleVariance: roundForResponse(indicators.scheduleVariance),
    costPerformanceIndex: roundIndicator(indicators.costPerformanceIndex),
    schedulePerformanceIndex: roundIndicator(indicators.schedulePerformanceIndex),
    estimateAtCompletion: roundIndicator(indicators.estimateAtCompletion),
    varianceAtCompletion: roundIndicator(indicators.varianceAtCompletion),
  };
}

export function toEvaluationResponse(evaluation: ProjectEvaluation): ProjectEvaluation {
  return {
    activities: evaluation.activities.map((activity) => roundPerformanceIndicators(activity)),
    project: roundPerformanceIndicators(evaluation.project),
  };
}
