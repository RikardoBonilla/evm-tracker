import { PerformanceIndicators } from '../api/api.types';
import {
  costStatusLabel,
  costStatusTone,
  scheduleStatusLabel,
  scheduleStatusTone,
  Tone,
  unavailableReasonLabel,
} from './status';

export interface ProjectHealth {
  tone: Tone;
  headline: string;
  detail: string;
}

const DETAIL_SEPARATOR = ' · ';

/**
 * The answer to "is this project doing well?" in one line, from CPI and SPI.
 * Any bad index makes the project need attention; it is on track only when both are good.
 */
export function projectHealth(project: PerformanceIndicators): ProjectHealth {
  const tones = [costStatusTone(project.costStatus), scheduleStatusTone(project.scheduleStatus)];
  const detail = [
    costStatusLabel(project.costStatus),
    scheduleStatusLabel(project.scheduleStatus),
  ].join(DETAIL_SEPARATOR);

  if (tones.includes('bad')) {
    return { tone: 'bad', headline: 'Needs attention', detail };
  }
  if (tones.every((tone) => tone === 'unavailable')) {
    const reason =
      unavailableReasonLabel(project.costPerformanceIndex) ||
      unavailableReasonLabel(project.schedulePerformanceIndex);
    return { tone: 'unavailable', headline: 'Not enough data yet', detail: reason };
  }
  if (tones.includes('unavailable')) {
    return { tone: 'unavailable', headline: 'Partly measured', detail };
  }
  return { tone: 'good', headline: 'On track', detail };
}
