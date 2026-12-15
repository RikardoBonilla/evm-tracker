import { Query, Schema } from 'mongoose';
import {
  excludeDeleted,
  INCLUDE_DELETED,
  SOFT_DELETE_FILTERED_QUERIES,
  softDeletePlugin,
} from './soft-delete.plugin';

function fakeQuery(options: Record<string, unknown>) {
  return { getOptions: () => options, where: jest.fn() };
}

describe('excludeDeleted', () => {
  it('adds deletedAt: null to a normal query', () => {
    const query = fakeQuery({});

    excludeDeleted.call(query as unknown as Query<unknown, unknown>);

    expect(query.where).toHaveBeenCalledWith({ deletedAt: null });
  });

  it('leaves the query untouched when it asks to include deleted documents', () => {
    const query = fakeQuery(INCLUDE_DELETED);

    excludeDeleted.call(query as unknown as Query<unknown, unknown>);

    expect(query.where).not.toHaveBeenCalled();
  });
});

describe('softDeletePlugin', () => {
  it('registers the hook on every query that reads or updates documents', () => {
    const schema = { pre: jest.fn() };

    softDeletePlugin(schema as unknown as Schema);

    expect(schema.pre).toHaveBeenCalledWith(SOFT_DELETE_FILTERED_QUERIES, excludeDeleted);
    expect(SOFT_DELETE_FILTERED_QUERIES).toEqual(
      expect.arrayContaining(['find', 'findOne', 'findOneAndUpdate', 'updateMany']),
    );
  });
});
