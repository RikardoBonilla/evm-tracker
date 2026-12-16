import { ProjectRecord } from './schemas/project.schema';

/** What clients receive: a string id, and no MongoDB internals such as _id or __v. */
export interface ProjectResponse {
  id: string;
  name: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

export function toProjectResponse(project: ProjectRecord): ProjectResponse {
  return {
    id: project._id.toString(),
    name: project.name,
    description: project.description,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
  };
}
