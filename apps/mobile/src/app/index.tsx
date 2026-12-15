import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Project } from '../api/api.types';
import { projectsApi } from '../api/projects.api';
import { Button } from '../components/Button';
import { ConfirmDeleteDialog } from '../components/ConfirmDeleteDialog';
import { Loading, Message } from '../components/Message';
import { Screen } from '../components/Screen';
import { SectionHeader } from '../components/SectionHeader';
import { ProjectFormDialog } from '../features/projects/ProjectFormDialog';
import { ProjectList } from '../features/projects/ProjectList';
import { useApiResource } from '../hooks/use-api-resource';

type OpenDialog = { kind: 'form'; project?: Project } | { kind: 'delete'; project: Project };

export default function ProjectsScreen() {
  const router = useRouter();
  const { data: projects, loading, error, reload } = useApiResource(projectsApi.list);
  const [dialog, setDialog] = useState<OpenDialog>();
  const closeDialog = (changed: boolean) => {
    setDialog(undefined);
    if (changed) {
      void reload();
    }
  };

  return (
    <Screen>
      <SectionHeader
        title="Your projects"
        action={<Button label="+ New project" onPress={() => setDialog({ kind: 'form' })} />}
      />
      {error ? <Message kind="error" text={error} onRetry={reload} /> : null}
      {loading && !projects ? <Loading /> : null}
      {projects ? (
        <ProjectList
          projects={projects}
          onOpen={(project) => router.push(`/projects/${project.id}`)}
          onEdit={(project) => setDialog({ kind: 'form', project })}
          onDelete={(project) => setDialog({ kind: 'delete', project })}
        />
      ) : null}
      {dialog?.kind === 'form' ? (
        <ProjectFormDialog project={dialog.project} onClose={closeDialog} />
      ) : null}
      {dialog?.kind === 'delete' ? (
        <ConfirmDeleteDialog
          title="Delete project?"
          message={`"${dialog.project.name}" and its activities will be removed from the list. They are kept in the database and can be restored through the API.`}
          onDelete={() => projectsApi.remove(dialog.project.id)}
          onClose={closeDialog}
        />
      ) : null}
    </Screen>
  );
}
