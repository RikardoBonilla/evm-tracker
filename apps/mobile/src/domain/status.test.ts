import {
  costStatusLabel,
  costStatusTone,
  indicatorVarianceTone,
  scheduleStatusLabel,
  scheduleStatusTone,
  unavailableReasonLabel,
  varianceTone,
} from './status';

describe('cost status', () => {
  it.each([
    ['UNDER_BUDGET', 'good', 'Under budget'],
    ['ON_BUDGET', 'good', 'On budget'],
    ['OVER_BUDGET', 'bad', 'Over budget'],
    ['NOT_AVAILABLE', 'unavailable', 'Cost not measurable yet'],
  ] as const)('%s is %s: "%s"', (status, tone, label) => {
    expect(costStatusTone(status)).toBe(tone);
    expect(costStatusLabel(status)).toBe(label);
  });
});

describe('schedule status', () => {
  it.each([
    ['AHEAD_OF_SCHEDULE', 'good', 'Ahead of schedule'],
    ['ON_SCHEDULE', 'good', 'On schedule'],
    ['BEHIND_SCHEDULE', 'bad', 'Behind schedule'],
    ['NOT_AVAILABLE', 'unavailable', 'Schedule not measurable yet'],
  ] as const)('%s is %s: "%s"', (status, tone, label) => {
    expect(scheduleStatusTone(status)).toBe(tone);
    expect(scheduleStatusLabel(status)).toBe(label);
  });
});

describe('unavailableReasonLabel', () => {
  it.each([
    ['NO_ACTIVITIES', 'No activities yet'],
    ['NO_ACTUAL_COST', 'No cost recorded yet (AC is 0)'],
    ['NO_PLANNED_VALUE', 'Nothing planned yet (PV is 0)'],
    ['NO_EARNED_VALUE', 'No progress yet (EV is 0)'],
  ] as const)('%s → "%s"', (reason, label) => {
    expect(unavailableReasonLabel({ value: null, unavailableReason: reason })).toBe(label);
  });

  it('is empty when the indicator has a value', () => {
    expect(unavailableReasonLabel({ value: 0.98, unavailableReason: null })).toBe('');
  });
});

describe('variance tones (CV, SV, VAC)', () => {
  it.each([
    [1000, 'good'],
    [-500, 'bad'],
    [0, 'neutral'],
  ] as const)('%p is %s', (variance, tone) => {
    expect(varianceTone(variance)).toBe(tone);
  });

  it('VAC that cannot be calculated is unavailable', () => {
    expect(indicatorVarianceTone({ value: null, unavailableReason: 'NO_EARNED_VALUE' })).toBe(
      'unavailable',
    );
    expect(indicatorVarianceTone({ value: -952.38, unavailableReason: null })).toBe('bad');
  });
});
