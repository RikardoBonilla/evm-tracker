import { Activity, Project } from '../api/api.types';
import {
  ActivityFormValues,
  parseNumber,
  toActivityFormValues,
  toProjectFormValues,
  validateActivityForm,
  validateProjectForm,
} from './form-validation';

const DEVELOPMENT: ActivityFormValues = {
  name: ' Development ',
  budgetAtCompletion: '20,000',
  plannedProgressPercent: '50',
  actualProgressPercent: '40',
  actualCost: '10000',
};

describe('parseNumber', () => {
  it.each([
    ['1000', 1000],
    [' 1,000.5 ', 1000.5],
    ['0', 0],
    ['-3', -3],
    ['', null],
    ['abc', null],
    ['Infinity', null],
  ])('%p → %p', (text, expected) => {
    expect(parseNumber(text)).toBe(expected);
  });
});

describe('validateActivityForm', () => {
  it('returns the trimmed name and parsed numbers when everything is valid', () => {
    expect(validateActivityForm(DEVELOPMENT)).toEqual({
      valid: true,
      input: {
        name: 'Development',
        budgetAtCompletion: 20000,
        plannedProgressPercent: 50,
        actualProgressPercent: 40,
        actualCost: 10000,
      },
    });
  });

  it('accepts the limits: 0 and 100 percent, 0 cost', () => {
    const limits = {
      ...DEVELOPMENT,
      plannedProgressPercent: '0',
      actualProgressPercent: '100',
      actualCost: '0',
    };

    expect(validateActivityForm(limits).valid).toBe(true);
  });

  it('applies the same rules as the API, one message per field', () => {
    const result = validateActivityForm({
      name: '   ',
      budgetAtCompletion: '0',
      plannedProgressPercent: '101',
      actualProgressPercent: 'abc',
      actualCost: '-1',
    });

    expect(result).toEqual({
      valid: false,
      errors: {
        name: 'Required',
        budgetAtCompletion: 'Must be greater than 0',
        plannedProgressPercent: 'Must be from 0 to 100',
        actualProgressPercent: 'Must be a number',
        actualCost: 'Cannot be negative',
      },
    });
  });

  it('empty numbers are required', () => {
    const result = validateActivityForm({ ...DEVELOPMENT, budgetAtCompletion: '' });

    expect(result).toEqual({ valid: false, errors: { budgetAtCompletion: 'Required' } });
  });

  it('rejects a name longer than 120 characters', () => {
    const result = validateActivityForm({ ...DEVELOPMENT, name: 'x'.repeat(121) });

    expect(result).toEqual({ valid: false, errors: { name: 'At most 120 characters' } });
  });
});

describe('validateProjectForm', () => {
  it('trims name and description', () => {
    expect(validateProjectForm({ name: ' Website ', description: ' New site ' })).toEqual({
      valid: true,
      input: { name: 'Website', description: 'New site' },
    });
  });

  it('requires a name, and limits the description to 500 characters', () => {
    expect(validateProjectForm({ name: '', description: 'x'.repeat(501) })).toEqual({
      valid: false,
      errors: { name: 'Required', description: 'At most 500 characters' },
    });
  });
});

describe('form values', () => {
  it('are empty for a new project or activity', () => {
    expect(toProjectFormValues()).toEqual({ name: '', description: '' });
    expect(toActivityFormValues()).toEqual({
      name: '',
      budgetAtCompletion: '',
      plannedProgressPercent: '',
      actualProgressPercent: '',
      actualCost: '',
    });
  });

  it('hold the current values to edit', () => {
    expect(toProjectFormValues({ name: 'Website', description: 'Site' } as Project)).toEqual({
      name: 'Website',
      description: 'Site',
    });
    expect(
      toActivityFormValues({
        name: 'Testing',
        budgetAtCompletion: 10000,
        plannedProgressPercent: 20,
        actualProgressPercent: 30,
        actualCost: 2500,
      } as Activity),
    ).toEqual({
      name: 'Testing',
      budgetAtCompletion: '10000',
      plannedProgressPercent: '20',
      actualProgressPercent: '30',
      actualCost: '2500',
    });
  });
});
