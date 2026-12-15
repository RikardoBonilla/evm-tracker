import { Tone } from '../domain/status';
import { colors } from './colors';

/** One strong and one soft color per tone: the soft one for backgrounds, the strong one for text. */
export const toneColors: Record<Tone, { strong: string; soft: string }> = {
  good: { strong: colors.good, soft: colors.goodSoft },
  bad: { strong: colors.bad, soft: colors.badSoft },
  neutral: { strong: colors.neutral, soft: colors.neutralSoft },
  unavailable: { strong: colors.unavailable, soft: colors.unavailableSoft },
};
