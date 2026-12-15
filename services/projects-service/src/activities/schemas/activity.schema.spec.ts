import { model, Types } from 'mongoose';
import { Activity, ActivitySchema } from './activity.schema';

const ActivityModel = model<Activity>('ActivitySchemaTest', ActivitySchema);

const validActivity = {
  projectId: new Types.ObjectId(),
  name: 'Development',
  budgetAtCompletion: 20000,
  plannedProgressPercent: 50,
  actualProgressPercent: 40,
  actualCost: 10000,
};

/** Validates without a database and returns the names of the invalid fields. */
function invalidFields(overrides: Record<string, unknown>): string[] {
  const error = new ActivityModel({ ...validActivity, ...overrides }).validateSync();
  return error ? Object.keys(error.errors) : [];
}

describe('ActivitySchema (second line of defense after request validation)', () => {
  it('accepts a valid activity', () => {
    expect(invalidFields({})).toEqual([]);
  });

  it.each([
    ['budgetAtCompletion', 0],
    ['budgetAtCompletion', -1],
    ['plannedProgressPercent', -1],
    ['plannedProgressPercent', 101],
    ['actualProgressPercent', 101],
    ['actualCost', -1],
  ])('rejects %s = %d', (field, value) => {
    expect(invalidFields({ [field]: value })).toEqual([field]);
  });

  it('requires projectId and every EVM input', () => {
    const error = new ActivityModel({}).validateSync();

    expect(Object.keys(error?.errors ?? {}).sort()).toEqual([
      'actualCost',
      'actualProgressPercent',
      'budgetAtCompletion',
      'name',
      'plannedProgressPercent',
      'projectId',
    ]);
  });

  it('declares the projectId index with the same name as the init script', () => {
    expect(ActivitySchema.indexes()).toContainEqual([
      { projectId: 1 },
      expect.objectContaining({ name: 'idx_activities_projectId' }),
    ]);
  });
});
