/**
 * The contract of evm-service's POST /evm/evaluate, as this service consumes it.
 * evm-service owns these shapes; they are repeated here because services share no code.
 */

export const UNAVAILABLE_REASONS = [
  'NO_ACTIVITIES',
  'NO_ACTUAL_COST',
  'NO_PLANNED_VALUE',
  'NO_EARNED_VALUE',
] as const;
export type UnavailableReason = (typeof UNAVAILABLE_REASONS)[number];

export const COST_STATUSES = ['UNDER_BUDGET', 'ON_BUDGET', 'OVER_BUDGET', 'NOT_AVAILABLE'] as const;
export type CostStatus = (typeof COST_STATUSES)[number];

export const SCHEDULE_STATUSES = [
  'AHEAD_OF_SCHEDULE',
  'ON_SCHEDULE',
  'BEHIND_SCHEDULE',
  'NOT_AVAILABLE',
] as const;
export type ScheduleStatus = (typeof SCHEDULE_STATUSES)[number];

export interface EvmActivityInput {
  name: string;
  budgetAtCompletion: number;
  plannedProgressPercent: number;
  actualProgressPercent: number;
  actualCost: number;
}

export interface EvmIndicator {
  value: number | null;
  unavailableReason: UnavailableReason | null;
}

export interface EvmPerformanceIndicators {
  budgetAtCompletion: number;
  plannedValue: number;
  earnedValue: number;
  actualCost: number;
  costVariance: number;
  scheduleVariance: number;
  costPerformanceIndex: EvmIndicator;
  schedulePerformanceIndex: EvmIndicator;
  estimateAtCompletion: EvmIndicator;
  varianceAtCompletion: EvmIndicator;
  costStatus: CostStatus;
  scheduleStatus: ScheduleStatus;
}

export interface EvmActivityEvaluation extends EvmPerformanceIndicators {
  name: string;
}

export interface EvmEvaluation {
  activities: EvmActivityEvaluation[];
  project: EvmPerformanceIndicators;
}
