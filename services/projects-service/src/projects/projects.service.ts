import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ActivitiesService } from '../activities/activities.service';
import { INCLUDE_DELETED } from '../common/soft-delete/soft-delete.plugin';
import { projectNotDeleted, projectNotFound } from './project.errors';
import { ProjectResponse, toProjectResponse } from './project-response.mapper';
import { CreateProjectInput, UpdateProjectInput } from './project.types';
import { Project, ProjectRecord } from './schemas/project.schema';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectModel(Project.name) private readonly projectModel: Model<Project>,
    private readonly activitiesService: ActivitiesService,
  ) {}

  async create(input: CreateProjectInput): Promise<ProjectResponse> {
    const project = await this.projectModel.create(input);
    return toProjectResponse(project);
  }

  /** Newest projects first. The id breaks ties between projects created in the same millisecond. */
  async findAll(): Promise<ProjectResponse[]> {
    const projects = await this.projectModel.find().sort({ createdAt: 'desc', _id: 'desc' }).exec();
    return projects.map(toProjectResponse);
  }

  async findOne(id: Types.ObjectId): Promise<ProjectResponse> {
    const project = await this.projectModel.findById(id).exec();
    return toProjectResponse(this.ensureFound(project, id));
  }

  async update(id: Types.ObjectId, input: UpdateProjectInput): Promise<ProjectResponse> {
    const project = await this.projectModel
      .findByIdAndUpdate(id, input, { returnDocument: 'after', runValidators: true })
      .exec();
    return toProjectResponse(this.ensureFound(project, id));
  }

  /**
   * Soft-deletes the project and its active activities with one shared deletedAt, which is what
   * restore uses to find this cascade. Activities go first: if the last step fails, the project
   * stays visible and its activities can still be restored one by one.
   */
  async remove(id: Types.ObjectId): Promise<void> {
    const project = await this.projectModel.exists({ _id: id }).exec();
    if (!project) {
      throw projectNotFound(id);
    }
    const deletedAt = new Date();
    await this.activitiesService.softDeleteAllByProject(id, deletedAt);
    await this.projectModel.updateOne({ _id: id }, { deletedAt }).exec();
  }

  /**
   * Restores a deleted project and only the activities deleted in the same cascade (same deletedAt).
   * Activities go first: if the last step fails, the project is still deleted and restore can be
   * run again; the activities already restored no longer match and are left as they are.
   */
  async restore(id: Types.ObjectId): Promise<ProjectResponse> {
    const project = await this.projectModel.findById(id).setOptions(INCLUDE_DELETED).exec();
    const { deletedAt } = this.ensureFound(project, id);
    if (deletedAt === null) {
      throw projectNotDeleted(id);
    }
    await this.activitiesService.restoreDeletedWithProject(id, deletedAt);
    const restored = await this.projectModel
      .findByIdAndUpdate(id, { deletedAt: null }, { returnDocument: 'after' })
      .setOptions(INCLUDE_DELETED)
      .exec();
    return toProjectResponse(this.ensureFound(restored, id));
  }

  private ensureFound(project: ProjectRecord | null, id: Types.ObjectId): ProjectRecord {
    if (!project) {
      throw projectNotFound(id);
    }
    return project;
  }
}
