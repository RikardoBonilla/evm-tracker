import { Activity, ActivityInput } from './api.types';
import { request } from './http';

const activitiesPath = (projectId: string) => `/projects/${projectId}/activities`;

export const activitiesApi = {
  list: (projectId: string) => request<Activity[]>('GET', activitiesPath(projectId)),
  create: (projectId: string, input: ActivityInput) =>
    request<Activity>('POST', activitiesPath(projectId), input),
  update: (projectId: string, activityId: string, input: ActivityInput) =>
    request<Activity>('PATCH', `${activitiesPath(projectId)}/${activityId}`, input),
  remove: (projectId: string, activityId: string) =>
    request<void>('DELETE', `${activitiesPath(projectId)}/${activityId}`),
};
