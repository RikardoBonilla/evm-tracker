import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { SoftDeletable, softDeletePlugin } from '../../common/soft-delete/soft-delete.plugin';
import {
  PROJECT_DESCRIPTION_MAX_LENGTH,
  PROJECT_NAME_MAX_LENGTH,
  PROJECTS_COLLECTION,
} from '../projects.constants';

@Schema({ collection: PROJECTS_COLLECTION, timestamps: true })
export class Project extends SoftDeletable {
  @Prop({ required: true, trim: true, maxlength: PROJECT_NAME_MAX_LENGTH })
  name!: string;

  @Prop({ trim: true, maxlength: PROJECT_DESCRIPTION_MAX_LENGTH, default: '' })
  description!: string;

  /** Set by Mongoose (timestamps: true). */
  createdAt!: Date;

  /** Set by Mongoose (timestamps: true). */
  updatedAt!: Date;
}

export type ProjectDocument = HydratedDocument<Project>;

/** A stored project as the mapper needs it: the schema fields plus its id. */
export type ProjectRecord = Project & { _id: Types.ObjectId };

export const ProjectSchema = SchemaFactory.createForClass(Project);

ProjectSchema.plugin(softDeletePlugin);
