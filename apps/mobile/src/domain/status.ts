import { CostStatus, Indicator, ScheduleStatus, UnavailableReason } from '../api/api.types';

/** What a value means for the project leader. Each tone has one color in the theme. */
export type Tone = 'good' | 'bad' | 'unavailable';

const COST_STATUS: Record<CostStatus, { tone: Tone; label: string }> = {
  UNDER_BUDGET: { tone: 'good', label: 'Under budget' },
  ON_BUDGET: { tone: 'good', label: 'On budget' },
  OVER_BUDGET: { tone: 'bad', label: 'Over budget' },
  NOT_AVAILABLE: { tone: 'unavailable', label: 'Cost not measurable yet' },
};

const SCHEDULE_STATUS: Record<ScheduleStatus, { tone: Tone; label: string }> = {
  AHEAD_OF_SCHEDULE: { tone: 'good', label: 'Ahead of schedule' },
  ON_SCHEDULE: { tone: 'good', label: 'On schedule' },
  BEHIND_SCHEDULE: { tone: 'bad', label: 'Behind schedule' },
  NOT_AVAILABLE: { tone: 'unavailable', label: 'Schedule not measurable yet' },
};

const UNAVAILABLE_REASON: Record<UnavailableReason, string> = {
  NO_ACTIVITIES: 'No activities yet',
  NO_ACTUAL_COST: 'No cost recorded yet (AC is 0)',
  NO_PLANNED_VALUE: 'Nothing planned yet (PV is 0)',
  NO_EARNED_VALUE: 'No progress yet (EV is 0)',
};

export function costStatusTone(status: CostStatus): Tone {
  return COST_STATUS[status].tone;
}

export function costStatusLabel(status: CostStatus): string {
  return COST_STATUS[status].label;
}

export function scheduleStatusTone(status: ScheduleStatus): Tone {
  return SCHEDULE_STATUS[status].tone;
}

export function scheduleStatusLabel(status: ScheduleStatus): string {
  return SCHEDULE_STATUS[status].label;
}

/** Why an indicator is null, in plain words. Empty when the indicator has a value. */
export function unavailableReasonLabel(indicator: Indicator): string {
  return indicator.unavailableReason === null
    ? ''
    : UNAVAILABLE_REASON[indicator.unavailableReason];
}

/**
 * CV, SV and VAC: negative is bad. Zero is exactly on plan, which is good, the same as a CPI or SPI
 * of 1 (on budget, on schedule).
 */
export function varianceTone(value: number): Tone {
  return value < 0 ? 'bad' : 'good';
}

export function indicatorVarianceTone(indicator: Indicator): Tone {
  return indicator.value === null ? 'unavailable' : varianceTone(indicator.value);
}
