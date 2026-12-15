import { Error as MongooseError, model, Types } from 'mongoose';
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

/** Validates without a database and returns the names of the invalid fields, sorted. */
async function invalidFieldsOf(document: Record<string, unknown>): Promise<string[]> {
  try {
    await new ActivityModel(document).validate();
    return [];
  } catch (error) {
    if (error instanceof MongooseError.ValidationError) {
      return Object.keys(error.errors).sort();
    }
    throw error;
  }
}

const invalidFields = (overrides: Record<string, unknown>) =>
  invalidFieldsOf({ ...validActivity, ...overrides });

describe('ActivitySchema (second line of defense after request validation)', () => {
  it('accepts a valid activity', async () => {
    expect(await invalidFields({})).toEqual([]);
  });

  it.each([
    ['budgetAtCompletion', 0],
    ['budgetAtCompletion', -1],
    ['plannedProgressPercent', -1],
    ['plannedProgressPercent', 101],
    ['actualProgressPercent', 101],
    ['actualCost', -1],
  ])('rejects %s = %d', async (field, value) => {
    expect(await invalidFields({ [field]: value })).toEqual([field]);
  });

  it('requires projectId and every EVM input', async () => {
    expect(await invalidFieldsOf({})).toEqual([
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
