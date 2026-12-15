import { Types } from 'mongoose';
import { toActivityResponse } from './activity-response.mapper';
import { ActivityRecord } from './schemas/activity.schema';

describe('toActivityResponse', () => {
  it('exposes both ids as strings, keeps the EVM inputs, drops MongoDB internals and deletedAt', () => {
    const id = new Types.ObjectId();
    const projectId = new Types.ObjectId();
    const timestamp = new Date('2026-12-15T10:00:00Z');
    const stored = {
      _id: id,
      __v: 0,
      deletedAt: null,
      projectId,
      name: 'Development',
      budgetAtCompletion: 20000,
      plannedProgressPercent: 50,
      actualProgressPercent: 40,
      actualCost: 10000,
      createdAt: timestamp,
      updatedAt: timestamp,
    } as ActivityRecord;

    expect(toActivityResponse(stored)).toEqual({
      id: id.toHexString(),
      projectId: projectId.toHexString(),
      name: 'Development',
      budgetAtCompletion: 20000,
      plannedProgressPercent: 50,
      actualProgressPercent: 40,
      actualCost: 10000,
      createdAt: timestamp,
      updatedAt: timestamp,
    });
  });
});
