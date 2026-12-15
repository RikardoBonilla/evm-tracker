import { CostStatus, ScheduleStatus, UnavailableReason } from './evm.constants';

export interface ActivityInput {
  name: string;
  budgetAtCompletion: number;
  plannedProgressPercent: number;
  actualProgressPercent: number;
  actualCost: number;
}

/** The four values every other indicator is derived from. */
export interface BaseValues {
  budgetAtCompletion: number;
  plannedValue: number;
  earnedValue: number;
  actualCost: number;
}

/** A ratio-based indicator: either a number, or null with the reason it cannot be calculated. */
export type Indicator =
  | { value: number; unavailableReason: null }
  | { value: null; unavailableReason: UnavailableReason };

export interface PerformanceIndicators extends BaseValues {
  costVariance: number;
  scheduleVariance: number;
  costPerformanceIndex: Indicator;
  schedulePerformanceIndex: Indicator;
  estimateAtCompletion: Indicator;
  varianceAtCompletion: Indicator;
  costStatus: CostStatus;
  scheduleStatus: ScheduleStatus;
}

export interface ActivityEvaluation extends PerformanceIndicators {
  name: string;
}

export interface ProjectEvaluation {
  activities: ActivityEvaluation[];
  project: PerformanceIndicators;
}
