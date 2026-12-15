import { Activity, ActivityInput, Project, ProjectInput } from '../api/api.types';
import {
  ACTIVITY_NAME_MAX_LENGTH,
  MAX_PROGRESS_PERCENT,
  MIN_ACTUAL_COST,
  MIN_PROGRESS_PERCENT,
  PROJECT_DESCRIPTION_MAX_LENGTH,
  PROJECT_NAME_MAX_LENGTH,
} from './limits';

/** Either the input ready to send, or one message per invalid field. */
export type ValidationResult<Values, Input> =
  { valid: true; input: Input } | { valid: false; errors: Partial<Record<keyof Values, string>> };

export type ProjectFormValues = Record<keyof ProjectInput, string>;
export type ActivityFormValues = Record<keyof ActivityInput, string>;

type Check = (text: string) => string | null;

const required: Check = (text) => (text.trim() === '' ? 'Required' : null);

const maxLength =
  (max: number): Check =>
  (text) =>
    text.trim().length > max ? `At most ${max} characters` : null;

/** Accepts "1000", "1000.5" and "1,000". Returns null when the text is not a number. */
export function parseNumber(text: string): number | null {
  const normalized = text.trim().replace(/,/g, '');
  if (normalized === '') {
    return null;
  }
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

const numberCheck =
  (isValid: (value: number) => boolean, message: string): Check =>
  (text) => {
    const value = parseNumber(text);
    if (value === null) {
      return text.trim() === '' ? 'Required' : 'Must be a number';
    }
    return isValid(value) ? null : message;
  };

const ACTIVITY_CHECKS: Record<keyof ActivityFormValues, Check[]> = {
  name: [required, maxLength(ACTIVITY_NAME_MAX_LENGTH)],
  budgetAtCompletion: [numberCheck((value) => value > 0, 'Must be greater than 0')],
  plannedProgressPercent: [
    numberCheck(
      (value) => value >= MIN_PROGRESS_PERCENT && value <= MAX_PROGRESS_PERCENT,
      `Must be from ${MIN_PROGRESS_PERCENT} to ${MAX_PROGRESS_PERCENT}`,
    ),
  ],
  actualProgressPercent: [
    numberCheck(
      (value) => value >= MIN_PROGRESS_PERCENT && value <= MAX_PROGRESS_PERCENT,
      `Must be from ${MIN_PROGRESS_PERCENT} to ${MAX_PROGRESS_PERCENT}`,
    ),
  ],
  actualCost: [numberCheck((value) => value >= MIN_ACTUAL_COST, 'Cannot be negative')],
};

const PROJECT_CHECKS: Record<keyof ProjectFormValues, Check[]> = {
  name: [required, maxLength(PROJECT_NAME_MAX_LENGTH)],
  description: [maxLength(PROJECT_DESCRIPTION_MAX_LENGTH)],
};

function findErrors<Values extends Record<string, string>>(
  values: Values,
  checks: Record<keyof Values, Check[]>,
): Partial<Record<keyof Values, string>> {
  const errors: Partial<Record<keyof Values, string>> = {};
  for (const field of Object.keys(checks) as (keyof Values)[]) {
    const message = checks[field].map((check) => check(values[field])).find(Boolean);
    if (message) {
      errors[field] = message;
    }
  }
  return errors;
}

export function validateProjectForm(
  values: ProjectFormValues,
): ValidationResult<ProjectFormValues, ProjectInput> {
  const errors = findErrors(values, PROJECT_CHECKS);
  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }
  return {
    valid: true,
    input: { name: values.name.trim(), description: values.description.trim() },
  };
}

export function validateActivityForm(
  values: ActivityFormValues,
): ValidationResult<ActivityFormValues, ActivityInput> {
  const errors = findErrors(values, ACTIVITY_CHECKS);
  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }
  const number = (text: string) => parseNumber(text) as number;
  return {
    valid: true,
    input: {
      name: values.name.trim(),
      budgetAtCompletion: number(values.budgetAtCompletion),
      plannedProgressPercent: number(values.plannedProgressPercent),
      actualProgressPercent: number(values.actualProgressPercent),
      actualCost: number(values.actualCost),
    },
  };
}

/** Empty fields for a new project, or the project's current values to edit it. */
export function toProjectFormValues(project?: Project): ProjectFormValues {
  return { name: project?.name ?? '', description: project?.description ?? '' };
}

export function toActivityFormValues(activity?: Activity): ActivityFormValues {
  const text = (value: number | undefined) => (value === undefined ? '' : String(value));
  return {
    name: activity?.name ?? '',
    budgetAtCompletion: text(activity?.budgetAtCompletion),
    plannedProgressPercent: text(activity?.plannedProgressPercent),
    actualProgressPercent: text(activity?.actualProgressPercent),
    actualCost: text(activity?.actualCost),
  };
}
