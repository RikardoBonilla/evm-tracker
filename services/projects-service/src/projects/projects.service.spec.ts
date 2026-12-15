import { ConflictException, NotFoundException } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { ActivitiesService } from '../activities/activities.service';
import { INCLUDE_DELETED } from '../common/soft-delete/soft-delete.plugin';
import { ProjectsService } from './projects.service';
import { Project, ProjectRecord } from './schemas/project.schema';

function storedProject(overrides: Partial<ProjectRecord> = {}): ProjectRecord {
  return {
    _id: new Types.ObjectId(),
    name: 'Sample project',
    description: '',
    createdAt: new Date('2026-12-15T10:00:00Z'),
    updatedAt: new Date('2026-12-15T10:00:00Z'),
    deletedAt: null,
    ...overrides,
  };
}

/** Fakes a Mongoose query that resolves to the given value: chainable setOptions(), then exec(). */
function query<T>(value: T) {
  const fakeQuery = { exec: jest.fn().mockResolvedValue(value), setOptions: jest.fn() };
  fakeQuery.setOptions.mockReturnValue(fakeQuery);
  return fakeQuery;
}

describe('ProjectsService', () => {
  const projectModel = {
    create: jest.fn(),
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    updateOne: jest.fn(),
    exists: jest.fn(),
  };
  const activitiesService = {
    softDeleteAllByProject: jest.fn(),
    restoreDeletedWithProject: jest.fn(),
  };
  const service = new ProjectsService(
    projectModel as unknown as Model<Project>,
    activitiesService as unknown as ActivitiesService,
  );
  const missingId = new Types.ObjectId();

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

    expect(sort).toHaveBeenCalledWith({ createdAt: 'desc', _id: 'desc' });
    expect(result).toHaveLength(2);
  });

  it('findOne: returns the project when it exists', async () => {
    const project = storedProject();
    projectModel.findById.mockReturnValue(query(project));

    const result = await service.findOne(project._id);

    expect(result.id).toBe(project._id.toHexString());
  });

  it('findOne: throws 404 when the project does not exist', async () => {
    projectModel.findById.mockReturnValue(query(null));

    await expect(service.findOne(missingId)).rejects.toThrow(NotFoundException);
  });

  it('update: returns the updated project and runs schema validators', async () => {
    const project = storedProject({ name: 'Renamed' });
    projectModel.findByIdAndUpdate.mockReturnValue(query(project));

    const result = await service.update(project._id, { name: 'Renamed' });

    expect(projectModel.findByIdAndUpdate).toHaveBeenCalledWith(
      project._id,
      { name: 'Renamed' },
      { returnDocument: 'after', runValidators: true },
    );
    expect(result.name).toBe('Renamed');
  });

  it('update: throws 404 when the project does not exist', async () => {
    projectModel.findByIdAndUpdate.mockReturnValue(query(null));

    await expect(service.update(missingId, { name: 'Renamed' })).rejects.toThrow(NotFoundException);
  });

  it('remove: soft-deletes the activities first, then the project, with the same deletedAt', async () => {
    const project = storedProject();
    projectModel.exists.mockReturnValue(query({ _id: project._id }));
    activitiesService.softDeleteAllByProject.mockResolvedValue(3);
    projectModel.updateOne.mockReturnValue(query({ modifiedCount: 1 }));

    await expect(service.remove(project._id)).resolves.toBeUndefined();

    const [activitiesProjectId, activitiesDeletedAt] =
      activitiesService.softDeleteAllByProject.mock.calls[0];
    expect(activitiesProjectId).toBe(project._id);
    expect(activitiesDeletedAt).toBeInstanceOf(Date);
    expect(projectModel.updateOne).toHaveBeenCalledWith(
      { _id: project._id },
      { deletedAt: activitiesDeletedAt },
    );
    expect(activitiesService.softDeleteAllByProject.mock.invocationCallOrder[0]).toBeLessThan(
      projectModel.updateOne.mock.invocationCallOrder[0],
    );
  });

  it('remove: throws 404 and changes nothing when the project does not exist or is deleted', async () => {
    projectModel.exists.mockReturnValue(query(null));

    await expect(service.remove(missingId)).rejects.toThrow(NotFoundException);
    expect(activitiesService.softDeleteAllByProject).not.toHaveBeenCalled();
    expect(projectModel.updateOne).not.toHaveBeenCalled();
  });

  describe('restore', () => {
    const deletedAt = new Date('2026-12-15T12:00:00Z');

    it('restores the activities of the same cascade first, then the project', async () => {
      const deleted = storedProject({ deletedAt });
      const lookup = query(deleted);
      const update = query({ ...deleted, deletedAt: null });
      projectModel.findById.mockReturnValue(lookup);
      projectModel.findByIdAndUpdate.mockReturnValue(update);
      activitiesService.restoreDeletedWithProject.mockResolvedValue(2);

      const result = await service.restore(deleted._id);

      expect(lookup.setOptions).toHaveBeenCalledWith(INCLUDE_DELETED);
      expect(activitiesService.restoreDeletedWithProject).toHaveBeenCalledWith(
        deleted._id,
        deletedAt,
      );
      expect(projectModel.findByIdAndUpdate).toHaveBeenCalledWith(
        deleted._id,
        { deletedAt: null },
        { returnDocument: 'after' },
      );
      expect(activitiesService.restoreDeletedWithProject.mock.invocationCallOrder[0]).toBeLessThan(
        projectModel.findByIdAndUpdate.mock.invocationCallOrder[0],
      );
      expect(result.id).toBe(deleted._id.toHexString());
    });

    it('throws 404 when the project never existed', async () => {
      projectModel.findById.mockReturnValue(query(null));

      await expect(service.restore(missingId)).rejects.toThrow(NotFoundException);
      expect(activitiesService.restoreDeletedWithProject).not.toHaveBeenCalled();
    });

    it('throws 409 and changes nothing when the project is not deleted', async () => {
      projectModel.findById.mockReturnValue(query(storedProject()));

      await expect(service.restore(missingId)).rejects.toThrow(ConflictException);
      expect(activitiesService.restoreDeletedWithProject).not.toHaveBeenCalled();
      expect(projectModel.findByIdAndUpdate).not.toHaveBeenCalled();
    });
  });
});
