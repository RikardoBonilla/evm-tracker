/** Progress is entered as 0–100; dividing by this scale turns it into a fraction. */
export const PERCENT_SCALE = 100;
export const MIN_PROGRESS_PERCENT = 0;
export const MAX_PROGRESS_PERCENT = 100;

/** A CPI or SPI equal to this value means exactly on budget or on schedule. */
export const PERFORMANCE_INDEX_TARGET = 1;

/** Absorbs floating-point noise when comparing an index with its target (0.9999999999 counts as 1). */
export const FLOATING_POINT_TOLERANCE = 1e-9;

/** Why an indicator could not be calculated. */
export enum UnavailableReason {
  NoActivities = 'NO_ACTIVITIES',
  NoActualCost = 'NO_ACTUAL_COST',
  NoPlannedValue = 'NO_PLANNED_VALUE',
  NoEarnedValue = 'NO_EARNED_VALUE',
}

export enum CostStatus {
  UnderBudget = 'UNDER_BUDGET',
  OnBudget = 'ON_BUDGET',
  OverBudget = 'OVER_BUDGET',
  NotAvailable = 'NOT_AVAILABLE',
}

export enum ScheduleStatus {
  AheadOfSchedule = 'AHEAD_OF_SCHEDULE',
  OnSchedule = 'ON_SCHEDULE',
  BehindSchedule = 'BEHIND_SCHEDULE',
  NotAvailable = 'NOT_AVAILABLE',
}
