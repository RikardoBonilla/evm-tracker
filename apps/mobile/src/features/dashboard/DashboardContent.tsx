import { Activity } from '../../api/api.types';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Message } from '../../components/Message';
import { SectionHeader } from '../../components/SectionHeader';
import { toActivityRows } from '../../domain/activity-rows';
import { ProjectDashboard } from '../../hooks/use-project-dashboard';
import { ActivitiesTable } from './ActivitiesTable';
import { ProjectSummary } from './ProjectSummary';
import { PvEvAcChart } from './PvEvAcChart';

interface DashboardContentProps {
  dashboard: ProjectDashboard;
  onAdd: () => void;
  onEdit: (activity: Activity) => void;
  onDelete: (activity: Activity) => void;
}

/** Summary first (the verdict), then the detail per activity, then the chart. */
export function DashboardContent({ dashboard, onAdd, onEdit, onDelete }: DashboardContentProps) {
  const { activities, indicators, indicatorsError } = dashboard;
  return (
    <>
      {indicatorsError ? (
        <Message kind="error" text={`Indicators are not available right now: ${indicatorsError}`} />
      ) : null}
      {indicators ? <ProjectSummary project={indicators.project} /> : null}
      <Card>
        <SectionHeader
          title="Activities"
          action={<Button label="+ Add activity" onPress={onAdd} />}
        />
        {activities.length === 0 ? (
          <Message text="No activities yet. Add one to see the indicators." />
        ) : (
          <ActivitiesTable
            rows={toActivityRows(activities, indicators?.activities)}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        )}
      </Card>
      {indicators && indicators.activities.length > 0 ? (
        <Card>
          <SectionHeader title="Planned value, earned value and actual cost" />
          <PvEvAcChart activities={indicators.activities} />
        </Card>
      ) : null}
    </>
  );
}
