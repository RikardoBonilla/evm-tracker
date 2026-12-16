import { ActivityResponse } from '../activities/activity-response.mapper';
import { EvmActivityInput, EvmEvaluation, EvmPerformanceIndicators } from '../evm-client/evm.types';

export interface ActivityIndicators extends EvmPerformanceIndicators {
  activityId: string;
  name: string;
}

export interface ProjectIndicatorsResponse {
  projectId: string;
  activities: ActivityIndicators[];
  project: EvmPerformanceIndicators;
}

/** evm-service needs only the name and the four EVM inputs, not ids or dates. */
export function toEvmActivityInput(activity: ActivityResponse): EvmActivityInput {
  return {
    name: activity.name,
    budgetAtCompletion: activity.budgetAtCompletion,
    plannedProgressPercent: activity.plannedProgressPercent,
    actualProgressPercent: activity.actualProgressPercent,
    actualCost: activity.actualCost,
  };
}

/**
 * evm-service answers in the same order it received the activities, so each result is matched
 * to its activity by position. Names are not unique, so they cannot be used to match.
 */
export function toProjectIndicatorsResponse(
  projectId: string,
  activities: ActivityResponse[],
  evaluation: EvmEvaluation,
): ProjectIndicatorsResponse {
  return {
    projectId,
    activities: evaluation.activities.map((indicators, index) => ({
      ...indicators,
      activityId: activities[index].id,
    })),
    project: evaluation.project,
  };
}
