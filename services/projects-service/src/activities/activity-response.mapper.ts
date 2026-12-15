import { ActivityRecord } from './schemas/activity.schema';

/** What clients receive: string ids, and no MongoDB internals such as _id or __v. */
export interface ActivityResponse {
  id: string;
  projectId: string;
  name: string;
  budgetAtCompletion: number;
  plannedProgressPercent: number;
  actualProgressPercent: number;
  actualCost: number;
  createdAt: Date;
  updatedAt: Date;
}

export function toActivityResponse(activity: ActivityRecord): ActivityResponse {
  return {
    id: activity._id.toString(),
    projectId: activity.projectId.toString(),
    name: activity.name,
    budgetAtCompletion: activity.budgetAtCompletion,
    plannedProgressPercent: activity.plannedProgressPercent,
    actualProgressPercent: activity.actualProgressPercent,
    actualCost: activity.actualCost,
    createdAt: activity.createdAt,
    updatedAt: activity.updatedAt,
  };
}
