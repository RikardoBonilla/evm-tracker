import { CostStatus, ScheduleStatus, UnavailableReason } from './evm.constants';
import {
  calculateBaseValues,
  calculatePerformanceIndicators,
  sumBaseValues,
  unavailableIndicator,
} from './earned-value.calculator';
import { ActivityInput, PerformanceIndicators, ProjectEvaluation } from './evm.types';

/** With no activities there is nothing to measure: totals are 0 and every ratio is unavailable. */
function emptyProjectIndicators(): PerformanceIndicators {
  const noActivities = unavailableIndicator(UnavailableReason.NoActivities);
  return {
    ...sumBaseValues([]),
    costVariance: 0,
    scheduleVariance: 0,
    costPerformanceIndex: noActivities,
    schedulePerformanceIndex: noActivities,
    estimateAtCompletion: noActivities,
    varianceAtCompletion: noActivities,
    costStatus: CostStatus.NotAvailable,
    scheduleStatus: ScheduleStatus.NotAvailable,
  };
}

/** Indicators for each activity, and for the project from the summed base values. */
export function evaluateProject(activities: ActivityInput[]): ProjectEvaluation {
  const activityBaseValues = activities.map(calculateBaseValues);

  return {
    activities: activities.map((activity, index) => ({
      name: activity.name,
      ...calculatePerformanceIndicators(activityBaseValues[index]),
    })),
    project:
      activities.length === 0
        ? emptyProjectIndicators()
        : calculatePerformanceIndicators(sumBaseValues(activityBaseValues)),
  };
}
