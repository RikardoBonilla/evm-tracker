import { PerformanceIndicators } from '../api/api.types';
import { formatAmount } from './format';

export type ChartValueKey = 'plannedValue' | 'earnedValue' | 'actualCost';

/** The three bars per activity, in the order they are drawn. */
export const CHART_SERIES: { key: ChartValueKey; label: string }[] = [
  { key: 'plannedValue', label: 'PV (planned)' },
  { key: 'earnedValue', label: 'EV (earned)' },
  { key: 'actualCost', label: 'AC (actual cost)' },
];

/** The largest PV, EV or AC of all activities: the full height of the chart. */
export function chartMaximum(activities: Pick<PerformanceIndicators, ChartValueKey>[]): number {
  return activities.reduce(
    (max, activity) => Math.max(max, ...CHART_SERIES.map(({ key }) => activity[key])),
    0,
  );
}

/** Bar height as a share of the chart, from 0 to 1. */
export function barRatio(value: number, maximum: number): number {
  if (maximum <= 0) {
    return 0;
  }
  return Math.min(Math.max(value / maximum, 0), 1);
}

/** The value shown above a bar: the same format as the table, so both read the same. */
export function barLabel(value: number): string {
  return formatAmount(value);
}
