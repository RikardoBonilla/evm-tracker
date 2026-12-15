/**
 * The contract of evm-service's POST /evm/evaluate, as this service consumes it.
 * evm-service owns these shapes; they are repeated here because services share no code.
 */

export type UnavailableReason =
  'NO_ACTIVITIES' | 'NO_ACTUAL_COST' | 'NO_PLANNED_VALUE' | 'NO_EARNED_VALUE';

export type CostStatus = 'UNDER_BUDGET' | 'ON_BUDGET' | 'OVER_BUDGET' | 'NOT_AVAILABLE';

export type ScheduleStatus =
  'AHEAD_OF_SCHEDULE' | 'ON_SCHEDULE' | 'BEHIND_SCHEDULE' | 'NOT_AVAILABLE';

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
