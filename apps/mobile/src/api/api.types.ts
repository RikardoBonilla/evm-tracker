/** Shapes of the projects-service API (see its Swagger at /api-docs). */

export type UnavailableReason =
  'NO_ACTIVITIES' | 'NO_ACTUAL_COST' | 'NO_PLANNED_VALUE' | 'NO_EARNED_VALUE';

export type CostStatus = 'UNDER_BUDGET' | 'ON_BUDGET' | 'OVER_BUDGET' | 'NOT_AVAILABLE';

export type ScheduleStatus =
  'AHEAD_OF_SCHEDULE' | 'ON_SCHEDULE' | 'BEHIND_SCHEDULE' | 'NOT_AVAILABLE';

export interface Indicator {
  value: number | null;
  unavailableReason: UnavailableReason | null;
}

export interface PerformanceIndicators {
  budgetAtCompletion: number;
  plannedValue: number;
  earnedValue: number;
  actualCost: number;
  costVariance: number;
  scheduleVariance: number;
  costPerformanceIndex: Indicator;
  schedulePerformanceIndex: Indicator;
  estimateAtCompletion: Indicator;
  varianceAtCompletion: Indicator;
  costStatus: CostStatus;
  scheduleStatus: ScheduleStatus;
}

export interface ActivityIndicators extends PerformanceIndicators {
  activityId: string;
  name: string;
}

export interface ProjectIndicators {
  projectId: string;
  activities: ActivityIndicators[];
  project: PerformanceIndicators;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectInput {
  name: string;
  description: string;
}

/** The 5 values a project leader enters for each activity. */
export interface EvmInputs {
  budgetAtCompletion: number;
  plannedProgressPercent: number;
  actualProgressPercent: number;
  actualCost: number;
}

export interface Activity extends EvmInputs {
  id: string;
  projectId: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityInput extends EvmInputs {
  name: string;
}
