import { useCallback } from 'react';
import { activitiesApi } from '../api/activities.api';
import { Activity, Project, ProjectIndicators } from '../api/api.types';
import { indicatorsApi } from '../api/indicators.api';
import { projectsApi } from '../api/projects.api';
import { useApiResource } from './use-api-resource';

export interface ProjectDashboard {
  project: Project;
  activities: Activity[];
  indicators?: ProjectIndicators;
  /** Set when only the indicators failed: the project and its activities are still shown. */
  indicatorsError?: string;
}

async function loadIndicators(projectId: string) {
  try {
    return { indicators: await indicatorsApi.get(projectId) };
  } catch (caught) {
    return { indicatorsError: caught instanceof Error ? caught.message : String(caught) };
  }
}

/** Everything the dashboard shows, loaded in parallel. reload() after each change refreshes it all. */
export function useProjectDashboard(projectId: string) {
  const load = useCallback(async (): Promise<ProjectDashboard> => {
    const [project, activities, indicators] = await Promise.all([
      projectsApi.get(projectId),
      activitiesApi.list(projectId),
      loadIndicators(projectId),
    ]);
    return { project, activities, ...indicators };
  }, [projectId]);
  return useApiResource(load);
}
