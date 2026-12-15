import { useState } from 'react';
import { activitiesApi } from '../../api/activities.api';
import { Activity } from '../../api/api.types';
import { Dialog } from '../../components/Dialog';
import { TextField } from '../../components/TextField';
import {
  ActivityFormValues,
  toActivityFormValues,
  validateActivityForm,
} from '../../domain/form-validation';
import { useSubmit } from '../../hooks/use-submit';

const NUMBER_FIELDS: { field: keyof ActivityFormValues; label: string }[] = [
  { field: 'budgetAtCompletion', label: 'Budget (BAC)' },
  { field: 'plannedProgressPercent', label: 'Planned progress (%)' },
  { field: 'actualProgressPercent', label: 'Actual progress (%)' },
  { field: 'actualCost', label: 'Actual cost (AC)' },
];

interface ActivityFormDialogProps {
  projectId: string;
  /** The activity to edit; without it the dialog adds a new one. */
  activity?: Activity;
  onClose: (saved: boolean) => void;
}

export function ActivityFormDialog({ projectId, activity, onClose }: ActivityFormDialogProps) {
  const [values, setValues] = useState(toActivityFormValues(activity));
  const [errors, setErrors] = useState<Partial<ActivityFormValues>>({});
  const { busy, error, submit } = useSubmit();
  const change = (field: keyof ActivityFormValues) => (text: string) =>
    setValues((current) => ({ ...current, [field]: text }));

  const save = async () => {
    const result = validateActivityForm(values);
    setErrors(result.valid ? {} : result.errors);
    if (!result.valid) {
      return;
    }
    const saved = await submit(async () => {
      await (activity
        ? activitiesApi.update(projectId, activity.id, result.input)
        : activitiesApi.create(projectId, result.input));
    });
    if (saved) {
      onClose(true);
    }
  };

  return (
    <Dialog
      visible
      title={activity ? 'Edit activity' : 'New activity'}
      confirmLabel={activity ? 'Save' : 'Add'}
      onConfirm={save}
      onCancel={() => onClose(false)}
      busy={busy}
      error={error}
    >
      <TextField
        label="Name"
        value={values.name}
        onChangeText={change('name')}
        error={errors.name}
      />
      {NUMBER_FIELDS.map(({ field, label }) => (
        <TextField
          key={field}
          label={label}
          value={values[field]}
          onChangeText={change(field)}
          error={errors[field]}
          keyboardType="decimal-pad"
        />
      ))}
    </Dialog>
  );
}
