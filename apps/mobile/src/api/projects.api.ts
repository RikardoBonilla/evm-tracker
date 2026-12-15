import { Project, ProjectInput } from './api.types';
import { request } from './http';

export const projectsApi = {
  list: () => request<Project[]>('GET', '/projects'),
  get: (projectId: string) => request<Project>('GET', `/projects/${projectId}`),
  create: (input: ProjectInput) => request<Project>('POST', '/projects', input),
  update: (projectId: string, input: ProjectInput) =>
    request<Project>('PATCH', `/projects/${projectId}`, input),
  /** Soft delete: the API keeps the project and its activities and can restore them. */
  remove: (projectId: string) => request<void>('DELETE', `/projects/${projectId}`),
};
