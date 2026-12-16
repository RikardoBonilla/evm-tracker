import { barLabel, barRatio, chartMaximum } from './chart';

describe('chartMaximum', () => {
  it('is the largest PV, EV or AC of all activities (worked example)', () => {
    const activities = [
      { plannedValue: 10000, earnedValue: 10000, actualCost: 9000 },
      { plannedValue: 10000, earnedValue: 8000, actualCost: 10000 },
      { plannedValue: 2000, earnedValue: 3000, actualCost: 2500 },
    ];

    expect(chartMaximum(activities)).toBe(10000);
  });

  it('picks AC when it is the largest', () => {
    expect(chartMaximum([{ plannedValue: 100, earnedValue: 50, actualCost: 300 }])).toBe(300);
  });

  it('is 0 without activities', () => {
    expect(chartMaximum([])).toBe(0);
  });
});

describe('barRatio', () => {
  it.each([
    [5000, 10000, 0.5],
    [10000, 10000, 1],
    [0, 10000, 0],
  ])('%p of %p → %p', (value, maximum, ratio) => {
    expect(barRatio(value, maximum)).toBe(ratio);
  });

  it('is 0 when there is nothing to compare with', () => {
    expect(barRatio(0, 0)).toBe(0);
  });

  it('stays between 0 and 1', () => {
    expect(barRatio(-5, 10)).toBe(0);
    expect(barRatio(20, 10)).toBe(1);
  });
});

describe('barLabel', () => {
  it.each([
    [10000, '10,000'],
    [8333.33, '8,333.33'],
    [0, '0'],
  ])('shows %p as %p, like the table', (value, label) => {
    expect(barLabel(value)).toBe(label);
  });
});
