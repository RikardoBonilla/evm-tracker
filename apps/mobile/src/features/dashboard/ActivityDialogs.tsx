import { activitiesApi } from '../../api/activities.api';
import { Activity } from '../../api/api.types';
import { ConfirmDeleteDialog } from '../../components/ConfirmDeleteDialog';
import { ActivityFormDialog } from './ActivityFormDialog';

export type ActivityDialog =
  { kind: 'form'; activity?: Activity } | { kind: 'delete'; activity: Activity };

interface ActivityDialogsProps {
  projectId: string;
  dialog?: ActivityDialog;
  onClose: (changed: boolean) => void;
}

/** The open add/edit or delete dialog for an activity, if any. */
export function ActivityDialogs({ projectId, dialog, onClose }: ActivityDialogsProps) {
  if (dialog?.kind === 'form') {
    return (
      <ActivityFormDialog projectId={projectId} activity={dialog.activity} onClose={onClose} />
    );
  }
  if (dialog?.kind === 'delete') {
    return (
      <ConfirmDeleteDialog
        title="Delete activity?"
        message={`"${dialog.activity.name}" will be removed and the indicators recalculated without it.`}
        onDelete={() => activitiesApi.remove(projectId, dialog.activity.id)}
        onClose={onClose}
      />
    );
  }
  return null;
}
