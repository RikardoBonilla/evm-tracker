import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { projectNotFound } from '../projects/project.errors';
import { Project } from '../projects/schemas/project.schema';
import { ActivityResponse, toActivityResponse } from './activity-response.mapper';
import { CreateActivityInput, UpdateActivityInput } from './activity.types';
import { Activity, ActivityRecord } from './schemas/activity.schema';

@Injectable()
export class ActivitiesService {
  constructor(
    @InjectModel(Activity.name) private readonly activityModel: Model<Activity>,
    @InjectModel(Project.name) private readonly projectModel: Model<Project>,
  ) {}

  async create(projectId: Types.ObjectId, input: CreateActivityInput): Promise<ActivityResponse> {
    await this.ensureProjectExists(projectId);
    const activity = await this.activityModel.create({ ...input, projectId });
    return toActivityResponse(activity);
  }

  /** Oldest first: the order in which the activities were added. The id breaks ties. */
  async findAllByProject(projectId: Types.ObjectId): Promise<ActivityResponse[]> {
    await this.ensureProjectExists(projectId);
    const activities = await this.activityModel
      .find({ projectId })
      .sort({ createdAt: 'asc', _id: 'asc' })
      .exec();
    return activities.map(toActivityResponse);
  }

  async findOne(projectId: Types.ObjectId, activityId: Types.ObjectId): Promise<ActivityResponse> {
    const activity = await this.activityModel
      .findOne(this.activityOfProject(projectId, activityId))
      .exec();
    return toActivityResponse(this.ensureFound(activity, projectId, activityId));
  }

  async update(
    projectId: Types.ObjectId,
    activityId: Types.ObjectId,
    input: UpdateActivityInput,
  ): Promise<ActivityResponse> {
    const activity = await this.activityModel
      .findOneAndUpdate(this.activityOfProject(projectId, activityId), input, {
        returnDocument: 'after',
        runValidators: true,
      })
      .exec();
    return toActivityResponse(this.ensureFound(activity, projectId, activityId));
  }

  /** Soft delete: the document stays in the database with deletedAt set. */
  async remove(projectId: Types.ObjectId, activityId: Types.ObjectId): Promise<void> {
    const activity = await this.activityModel
      .findOneAndUpdate(this.activityOfProject(projectId, activityId), { deletedAt: new Date() })
      .exec();
    this.ensureFound(activity, projectId, activityId);
  }

  /**
   * Used when a project is deleted: marks its active activities with the project's deletedAt,
   * so restoring the project can bring back exactly this cascade. Returns how many were marked.
   */
  async softDeleteAllByProject(projectId: Types.ObjectId, deletedAt: Date): Promise<number> {
    const result = await this.activityModel.updateMany({ projectId }, { deletedAt }).exec();
    return result.modifiedCount;
  }

  /** Matching on both ids means an activity is never reachable through another project's URL. */
  private activityOfProject(projectId: Types.ObjectId, activityId: Types.ObjectId) {
    return { _id: activityId, projectId };
  }

  private async ensureProjectExists(projectId: Types.ObjectId): Promise<void> {
    const project = await this.projectModel.exists({ _id: projectId }).exec();
    if (!project) {
      throw projectNotFound(projectId);
    }
  }

  private ensureFound(
    activity: ActivityRecord | null,
    projectId: Types.ObjectId,
    activityId: Types.ObjectId,
  ): ActivityRecord {
    if (!activity) {
      throw new NotFoundException(`Activity ${activityId} not found in project ${projectId}`);
    }
    return activity;
  }
}
