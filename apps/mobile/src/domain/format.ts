import { Indicator } from '../api/api.types';

/** Shown wherever a value cannot be calculated. */
export const NOT_AVAILABLE_TEXT = '—';

const LOCALE = 'en-US';
const MAX_DECIMALS = 2;

const amountFormatter = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: 0,
  maximumFractionDigits: MAX_DECIMALS,
});

const indexFormatter = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: MAX_DECIMALS,
  maximumFractionDigits: MAX_DECIMALS,
});

/** 40952.38 → "40,952.38"; 10000 → "10,000". */
export function formatAmount(value: number): string {
  return amountFormatter.format(value);
}

/** Variances show their sign, so a loss is never mistaken for a gain: "+1,000", "-500", "0". */
export function formatSignedAmount(value: number): string {
  const formatted = formatAmount(Math.abs(value));
  if (value > 0) {
    return `+${formatted}`;
  }
  return value < 0 ? `-${formatted}` : formatted;
}

/** CPI and SPI always with 2 decimals: 1 → "1.00", 0.8 → "0.80". */
export function formatIndex(indicator: Indicator): string {
  return indicator.value === null ? NOT_AVAILABLE_TEXT : indexFormatter.format(indicator.value);
}

/** EAC: an amount that may not be available. */
export function formatIndicatorAmount(indicator: Indicator): string {
  return indicator.value === null ? NOT_AVAILABLE_TEXT : formatAmount(indicator.value);
}

/** VAC: a signed amount that may not be available. */
export function formatIndicatorSignedAmount(indicator: Indicator): string {
  return indicator.value === null ? NOT_AVAILABLE_TEXT : formatSignedAmount(indicator.value);
}

export function formatPercent(value: number): string {
  return `${formatAmount(value)}%`;
}
