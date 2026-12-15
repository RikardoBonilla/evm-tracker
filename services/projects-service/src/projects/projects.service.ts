import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ProjectResponse, toProjectResponse } from './project-response.mapper';
import { CreateProjectInput, UpdateProjectInput } from './project.types';
import { Project, ProjectRecord } from './schemas/project.schema';

@Injectable()
export class ProjectsService {
  constructor(@InjectModel(Project.name) private readonly projectModel: Model<Project>) {}

  async create(input: CreateProjectInput): Promise<ProjectResponse> {
    const project = await this.projectModel.create(input);
    return toProjectResponse(project);
  }

  /** Newest projects first. */
  async findAll(): Promise<ProjectResponse[]> {
    const projects = await this.projectModel.find().sort({ createdAt: 'desc' }).exec();
    return projects.map(toProjectResponse);
  }

  async findOne(id: string): Promise<ProjectResponse> {
    const project = await this.projectModel.findById(id).exec();
    return toProjectResponse(this.ensureFound(project, id));
  }

  async update(id: string, input: UpdateProjectInput): Promise<ProjectResponse> {
    const project = await this.projectModel
      .findByIdAndUpdate(id, input, { returnDocument: 'after', runValidators: true })
      .exec();
    return toProjectResponse(this.ensureFound(project, id));
  }

  async remove(id: string): Promise<void> {
    const project = await this.projectModel.findByIdAndDelete(id).exec();
    this.ensureFound(project, id);
  }

  private ensureFound(project: ProjectRecord | null, id: string): ProjectRecord {
    if (!project) {
      throw new NotFoundException(`Project ${id} not found`);
    }
    return project;
  }
}
