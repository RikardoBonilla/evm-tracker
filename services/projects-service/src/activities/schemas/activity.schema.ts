import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { SoftDeletable, softDeletePlugin } from '../../common/soft-delete/soft-delete.plugin';
import { Project } from '../../projects/schemas/project.schema';
import {
  ACTIVITIES_COLLECTION,
  ACTIVITY_NAME_MAX_LENGTH,
  ACTIVITY_PROJECT_INDEX_NAME,
  MAX_PROGRESS_PERCENT,
  MIN_ACTUAL_COST,
  MIN_PROGRESS_PERCENT,
} from '../activities.constants';

const isGreaterThanZero = {
  validator: (value: number) => value > 0,
  message: 'budgetAtCompletion must be greater than 0',
};

const progressPercentRange = {
  required: true,
  min: MIN_PROGRESS_PERCENT,
  max: MAX_PROGRESS_PERCENT,
};

@Schema({ collection: ACTIVITIES_COLLECTION, timestamps: true })
export class Activity extends SoftDeletable {
  @Prop({ type: Types.ObjectId, ref: Project.name, required: true })
  projectId!: Types.ObjectId;

  @Prop({ required: true, trim: true, maxlength: ACTIVITY_NAME_MAX_LENGTH })
  name!: string;

  @Prop({ required: true, validate: isGreaterThanZero })
  budgetAtCompletion!: number;

  @Prop(progressPercentRange)
  plannedProgressPercent!: number;

  @Prop(progressPercentRange)
  actualProgressPercent!: number;

  @Prop({ required: true, min: MIN_ACTUAL_COST })
  actualCost!: number;

  /** Set by Mongoose (timestamps: true). */
  createdAt!: Date;

  /** Set by Mongoose (timestamps: true). */
  updatedAt!: Date;
}

export type ActivityDocument = HydratedDocument<Activity>;

/** A stored activity as the mapper needs it: the schema fields plus its id. */
export type ActivityRecord = Activity & { _id: Types.ObjectId };

export const ActivitySchema = SchemaFactory.createForClass(Activity);

ActivitySchema.plugin(softDeletePlugin);

/** Reading the active activities of a project is the most common query. */
ActivitySchema.index({ projectId: 1, deletedAt: 1 }, { name: ACTIVITY_PROJECT_INDEX_NAME });
