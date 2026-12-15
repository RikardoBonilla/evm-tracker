import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Loading, Message } from '../../components/Message';
import { Screen } from '../../components/Screen';
import { ActivityDialog, ActivityDialogs } from '../../features/dashboard/ActivityDialogs';
import { DashboardContent } from '../../features/dashboard/DashboardContent';
import { useProjectDashboard } from '../../hooks/use-project-dashboard';

export default function ProjectDashboardScreen() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const { data, error, reload } = useProjectDashboard(projectId);
  const [dialog, setDialog] = useState<ActivityDialog>();
  /** After any change the whole dashboard reloads, so the indicators match the activities at once. */
  const closeDialog = (changed: boolean) => {
    setDialog(undefined);
    if (changed) {
      void reload();
    }
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: data?.project.name ?? 'Project dashboard' }} />
      {error ? <Message kind="error" text={error} onRetry={reload} /> : null}
      {!data && !error ? <Loading /> : null}
      {data ? (
        <DashboardContent
          dashboard={data}
          onAdd={() => setDialog({ kind: 'form' })}
          onEdit={(activity) => setDialog({ kind: 'form', activity })}
          onDelete={(activity) => setDialog({ kind: 'delete', activity })}
        />
      ) : null}
      <ActivityDialogs projectId={projectId} dialog={dialog} onClose={closeDialog} />
    </Screen>
  );
}
