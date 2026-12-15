import { PerformanceIndicators } from '../api/api.types';
import {
  formatAmount,
  formatIndicatorAmount,
  formatIndicatorSignedAmount,
  formatSignedAmount,
} from './format';
import { indicatorVarianceTone, Tone, varianceTone } from './status';

export interface SummaryMetric {
  label: string;
  value: string;
  hint: string;
  /** Only variances get a color; plain amounts do not say good or bad by themselves. */
  tone?: Tone;
}

/** The 8 project amounts, in reading order: budget, progress, cost, then the forecast. */
export function summaryMetrics(project: PerformanceIndicators): SummaryMetric[] {
  return [
    { label: 'BAC', value: formatAmount(project.budgetAtCompletion), hint: 'Total budget' },
    { label: 'PV', value: formatAmount(project.plannedValue), hint: 'Planned value' },
    { label: 'EV', value: formatAmount(project.earnedValue), hint: 'Earned value' },
    { label: 'AC', value: formatAmount(project.actualCost), hint: 'Actual cost' },
    {
      label: 'CV',
      value: formatSignedAmount(project.costVariance),
      hint: 'Cost variance (EV − AC)',
      tone: varianceTone(project.costVariance),
    },
    {
      label: 'SV',
      value: formatSignedAmount(project.scheduleVariance),
      hint: 'Schedule variance (EV − PV)',
      tone: varianceTone(project.scheduleVariance),
    },
    {
      label: 'EAC',
      value: formatIndicatorAmount(project.estimateAtCompletion),
      hint: 'Expected total cost',
    },
    {
      label: 'VAC',
      value: formatIndicatorSignedAmount(project.varianceAtCompletion),
      hint: 'Expected saving (+) or overrun (−)',
      tone: indicatorVarianceTone(project.varianceAtCompletion),
    },
  ];
}
