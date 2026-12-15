export const ACTIVITIES_COLLECTION = 'activities';

/** Same name as in database/mongo-init.js, so Mongoose and the init script define one index, not two. */
export const ACTIVITY_PROJECT_INDEX_NAME = 'idx_activities_projectId';

export const ACTIVITY_NAME_MAX_LENGTH = 120;
export const MIN_PROGRESS_PERCENT = 0;
export const MAX_PROGRESS_PERCENT = 100;
export const MIN_ACTUAL_COST = 0;
