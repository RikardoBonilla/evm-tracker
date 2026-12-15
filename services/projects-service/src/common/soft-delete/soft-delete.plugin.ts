import { Prop } from '@nestjs/mongoose';
import { MongooseQueryMiddleware, Query, Schema } from 'mongoose';

export const SOFT_DELETE_FIELD = 'deletedAt';
const INCLUDE_DELETED_OPTION = 'includeDeleted';

/** Pass to query.setOptions() when a query must also see deleted documents (restore). */
export const INCLUDE_DELETED = { [INCLUDE_DELETED_OPTION]: true };

/** Every query that reads or updates documents. Mongoose's exists() and findById() use findOne. */
export const SOFT_DELETE_FILTERED_QUERIES: MongooseQueryMiddleware[] = [
  'find',
  'findOne',
  'findOneAndUpdate',
  'countDocuments',
  'updateOne',
  'updateMany',
];

/** Base class for schemas whose documents are soft-deleted instead of removed. */
export abstract class SoftDeletable {
  /** When the document was deleted; null while it is active. */
  @Prop({ type: Date, default: null })
  deletedAt!: Date | null;
}

/** Query hook: hides deleted documents unless the query asked for them. */
export function excludeDeleted(this: Query<unknown, unknown>): void {
  if (this.getOptions()[INCLUDE_DELETED_OPTION]) {
    return;
  }
  this.where({ [SOFT_DELETE_FIELD]: null });
}

/**
 * The single place where "not deleted" is applied: services write normal queries,
 * and deleted documents stay invisible to them.
 */
export function softDeletePlugin(schema: Schema): void {
  schema.pre(SOFT_DELETE_FILTERED_QUERIES, excludeDeleted);
}
