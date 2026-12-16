import { ActivityIndicators } from '../api/api.types';
import { ActivityRow } from './activity-rows';
import {
  formatAmount,
  formatIndex,
  formatIndicatorAmount,
  formatIndicatorSignedAmount,
  formatPercent,
  formatSignedAmount,
  NOT_AVAILABLE_TEXT,
} from './format';
import {
  costStatusTone,
  indicatorVarianceTone,
  scheduleStatusTone,
  Tone,
  varianceTone,
} from './status';

export interface Cell {
  text: string;
  tone?: Tone;
}

export interface ActivityColumn {
  title: string;
  /** The name column is wider and left-aligned; the rest are numbers. */
  isName?: boolean;
  cell: (row: ActivityRow) => Cell;
}

/** A calculated column: shows a dash in grey when the indicators are not available. */
const calculated =
  (toCell: (indicators: ActivityIndicators) => Cell) =>
  ({ indicators }: ActivityRow): Cell =>
    indicators ? toCell(indicators) : { text: NOT_AVAILABLE_TEXT, tone: 'unavailable' };

/** The 5 inputs the leader enters, then the indicators calculated from them. */
export const ACTIVITY_COLUMNS: ActivityColumn[] = [
  { title: 'Activity', isName: true, cell: ({ activity }) => ({ text: activity.name }) },
  { title: 'BAC', cell: ({ activity }) => ({ text: formatAmount(activity.budgetAtCompletion) }) },
  {
    title: 'Planned %',
    cell: ({ activity }) => ({ text: formatPercent(activity.plannedProgressPercent) }),
  },
  {
    title: 'Actual %',
    cell: ({ activity }) => ({ text: formatPercent(activity.actualProgressPercent) }),
  },
  { title: 'AC', cell: ({ activity }) => ({ text: formatAmount(activity.actualCost) }) },
  { title: 'PV', cell: calculated((item) => ({ text: formatAmount(item.plannedValue) })) },
  { title: 'EV', cell: calculated((item) => ({ text: formatAmount(item.earnedValue) })) },
  {
    title: 'CV',
    cell: calculated((item) => ({
      text: formatSignedAmount(item.costVariance),
      tone: varianceTone(item.costVariance),
    })),
  },
  {
    title: 'SV',
    cell: calculated((item) => ({
      text: formatSignedAmount(item.scheduleVariance),
      tone: varianceTone(item.scheduleVariance),
    })),
  },
  {
    title: 'CPI',
    cell: calculated((item) => ({
      text: formatIndex(item.costPerformanceIndex),
      tone: costStatusTone(item.costStatus),
    })),
  },
  {
    title: 'SPI',
    cell: calculated((item) => ({
      text: formatIndex(item.schedulePerformanceIndex),
      tone: scheduleStatusTone(item.scheduleStatus),
    })),
  },
  {
    title: 'EAC',
    cell: calculated((item) => ({ text: formatIndicatorAmount(item.estimateAtCompletion) })),
  },
  {
    title: 'VAC',
    cell: calculated((item) => ({
      text: formatIndicatorSignedAmount(item.varianceAtCompletion),
      tone: indicatorVarianceTone(item.varianceAtCompletion),
    })),
  },
];
