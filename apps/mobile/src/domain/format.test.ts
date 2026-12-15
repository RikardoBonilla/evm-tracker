import {
  formatAmount,
  formatIndex,
  formatIndicatorAmount,
  formatIndicatorSignedAmount,
  formatPercent,
  formatSignedAmount,
  NOT_AVAILABLE_TEXT,
} from './format';

const value = (number: number) => ({ value: number, unavailableReason: null });
const unavailable = { value: null, unavailableReason: 'NO_ACTUAL_COST' as const };

describe('formatAmount', () => {
  it.each([
    [10000, '10,000'],
    [40952.38, '40,952.38'],
    [8333.333, '8,333.33'],
    [0, '0'],
    [-952.38, '-952.38'],
  ])('%p → %p', (amount, expected) => {
    expect(formatAmount(amount)).toBe(expected);
  });
});

describe('formatSignedAmount', () => {
  it.each([
    [1000, '+1,000'],
    [-500, '-500'],
    [0, '0'],
    [1666.67, '+1,666.67'],
  ])('%p → %p', (amount, expected) => {
    expect(formatSignedAmount(amount)).toBe(expected);
  });
});

describe('formatIndex', () => {
  it.each([
    [0.98, '0.98'],
    [1, '1.00'],
    [0.8, '0.80'],
    [0, '0.00'],
  ])('%p → %p', (index, expected) => {
    expect(formatIndex(value(index))).toBe(expected);
  });

  it('shows a dash when the index cannot be calculated', () => {
    expect(formatIndex(unavailable)).toBe(NOT_AVAILABLE_TEXT);
  });
});

describe('indicator amounts', () => {
  it('EAC as an amount, or a dash', () => {
    expect(formatIndicatorAmount(value(40952.38))).toBe('40,952.38');
    expect(formatIndicatorAmount(unavailable)).toBe(NOT_AVAILABLE_TEXT);
  });

  it('VAC as a signed amount, or a dash', () => {
    expect(formatIndicatorSignedAmount(value(-952.38))).toBe('-952.38');
    expect(formatIndicatorSignedAmount(value(1000))).toBe('+1,000');
    expect(formatIndicatorSignedAmount(unavailable)).toBe(NOT_AVAILABLE_TEXT);
  });
});

describe('formatPercent', () => {
  it('adds the percent sign', () => {
    expect(formatPercent(50)).toBe('50%');
    expect(formatPercent(12.5)).toBe('12.5%');
  });
});
