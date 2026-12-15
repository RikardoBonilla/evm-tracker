import { ProjectIndicators } from './api.types';
import { request } from './http';

export const indicatorsApi = {
  /** Calculated on every call, so it always reflects the latest activities. */
  get: (projectId: string) =>
    request<ProjectIndicators>('GET', `/projects/${projectId}/indicators`),
};
