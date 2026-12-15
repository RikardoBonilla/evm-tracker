import { Activity, ActivityIndicators } from '../api/api.types';

/** One table row: what the leader entered, and what evm-service calculated from it. */
export interface ActivityRow {
  activity: Activity;
  /** Missing when the indicators could not be loaded (e.g. evm-service is down). */
  indicators?: ActivityIndicators;
}

/** Joins by id, not by position or name: names can repeat, and both lists come from separate calls. */
export function toActivityRows(
  activities: Activity[],
  indicators: ActivityIndicators[] = [],
): ActivityRow[] {
  const byId = new Map(indicators.map((item) => [item.activityId, item]));
  return activities.map((activity) => ({ activity, indicators: byId.get(activity.id) }));
}
