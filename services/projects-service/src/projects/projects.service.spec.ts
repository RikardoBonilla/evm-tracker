import { NotFoundException } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { ProjectsService } from './projects.service';
import { Project, ProjectRecord } from './schemas/project.schema';

function storedProject(overrides: Partial<ProjectRecord> = {}): ProjectRecord {
  return {
    _id: new Types.ObjectId(),
    name: 'Sample project',
    description: '',
    createdAt: new Date('2026-12-15T10:00:00Z'),
    updatedAt: new Date('2026-12-15T10:00:00Z'),
    ...overrides,
  };
}

/** Mongoose queries end with .exec(); this fakes one that resolves to the given value. */
function query<T>(value: T) {
  return { exec: jest.fn().mockResolvedValue(value) };
}

describe('ProjectsService', () => {
  const projectModel = {
    create: jest.fn(),
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
  };
  const service = new ProjectsService(projectModel as unknown as Model<Project>);
  const missingId = new Types.ObjectId().toHexString();

  beforeEach(() => jest.resetAllMocks());

  it('create: stores the project and returns it with a string id', async () => {
    const project = storedProject({ name: 'New project' });
    projectModel.create.mockResolvedValue(project);

    const result = await service.create({ name: 'New project' });

    expect(projectModel.create).toHaveBeenCalledWith({ name: 'New project' });
    expect(result.id).toBe(project._id.toHexString());
    expect(result.name).toBe('New project');
  });

  it('findAll: returns every project, newest first', async () => {
    const sort = jest.fn().mockReturnValue(query([storedProject(), storedProject()]));
    projectModel.find.mockReturnValue({ sort });

    const result = await service.findAll();

    expect(sort).toHaveBeenCalledWith({ createdAt: 'desc' });
    expect(result).toHaveLength(2);
  });

  it('findOne: returns the project when it exists', async () => {
    const project = storedProject();
    projectModel.findById.mockReturnValue(query(project));

    const result = await service.findOne(project._id.toHexString());

    expect(result.id).toBe(project._id.toHexString());
  });

  it('findOne: throws 404 when the project does not exist', async () => {
    projectModel.findById.mockReturnValue(query(null));

    await expect(service.findOne(missingId)).rejects.toThrow(NotFoundException);
  });

  it('update: returns the updated project and runs schema validators', async () => {
    const project = storedProject({ name: 'Renamed' });
    projectModel.findByIdAndUpdate.mockReturnValue(query(project));

    const result = await service.update(project._id.toHexString(), { name: 'Renamed' });

    expect(projectModel.findByIdAndUpdate).toHaveBeenCalledWith(
      project._id.toHexString(),
      { name: 'Renamed' },
      { returnDocument: 'after', runValidators: true },
    );
    expect(result.name).toBe('Renamed');
  });

  it('update: throws 404 when the project does not exist', async () => {
    projectModel.findByIdAndUpdate.mockReturnValue(query(null));

    await expect(service.update(missingId, { name: 'Renamed' })).rejects.toThrow(NotFoundException);
  });

  it('remove: deletes the project when it exists', async () => {
    const project = storedProject();
    projectModel.findByIdAndDelete.mockReturnValue(query(project));

    await expect(service.remove(project._id.toHexString())).resolves.toBeUndefined();
  });

  it('remove: throws 404 when the project does not exist', async () => {
    projectModel.findByIdAndDelete.mockReturnValue(query(null));

    await expect(service.remove(missingId)).rejects.toThrow(NotFoundException);
  });
});
