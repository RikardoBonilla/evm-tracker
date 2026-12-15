import { Types } from 'mongoose';
import { toProjectResponse } from './project-response.mapper';
import { ProjectRecord } from './schemas/project.schema';

describe('toProjectResponse', () => {
  it('exposes the id as a string and drops MongoDB internals and deletedAt', () => {
    const id = new Types.ObjectId();
    const createdAt = new Date('2026-12-15T10:00:00Z');
    const updatedAt = new Date('2026-12-15T11:00:00Z');
    const stored = {
      _id: id,
      __v: 0,
      deletedAt: null,
      name: 'Sample project',
      description: 'Worked EVM example',
      createdAt,
      updatedAt,
    } as ProjectRecord;

    expect(toProjectResponse(stored)).toEqual({
      id: id.toHexString(),
      name: 'Sample project',
      description: 'Worked EVM example',
      createdAt,
      updatedAt,
    });
  });
});
