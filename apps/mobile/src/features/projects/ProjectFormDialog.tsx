import { useState } from 'react';
import { Project } from '../../api/api.types';
import { projectsApi } from '../../api/projects.api';
import { Dialog } from '../../components/Dialog';
import { TextField } from '../../components/TextField';
import {
  ProjectFormValues,
  toProjectFormValues,
  validateProjectForm,
} from '../../domain/form-validation';
import { useSubmit } from '../../hooks/use-submit';

interface ProjectFormDialogProps {
  /** The project to edit; without it the dialog creates a new one. */
  project?: Project;
  onClose: (saved: boolean) => void;
}

export function ProjectFormDialog({ project, onClose }: ProjectFormDialogProps) {
  const [values, setValues] = useState(toProjectFormValues(project));
  const [errors, setErrors] = useState<Partial<ProjectFormValues>>({});
  const { busy, error, submit } = useSubmit();
  const change = (field: keyof ProjectFormValues) => (text: string) =>
    setValues((current) => ({ ...current, [field]: text }));

  const save = async () => {
    const result = validateProjectForm(values);
    setErrors(result.valid ? {} : result.errors);
    if (!result.valid) {
      return;
    }
    const saved = await submit(async () => {
      await (project
        ? projectsApi.update(project.id, result.input)
        : projectsApi.create(result.input));
    });
    if (saved) {
      onClose(true);
    }
  };

  return (
    <Dialog
      visible
      title={project ? 'Edit project' : 'New project'}
      confirmLabel={project ? 'Save' : 'Create'}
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
      <TextField
        label="Description (optional)"
        value={values.description}
        onChangeText={change('description')}
        error={errors.description}
        multiline
      />
    </Dialog>
  );
}
