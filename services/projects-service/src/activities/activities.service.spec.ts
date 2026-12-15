import { ConflictException, NotFoundException } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { INCLUDE_DELETED } from '../common/soft-delete/soft-delete.plugin';
import { Project } from '../projects/schemas/project.schema';
import { ActivitiesService } from './activities.service';
import { Activity, ActivityRecord } from './schemas/activity.schema';

const projectId = new Types.ObjectId();
const activityId = new Types.ObjectId();

const DEVELOPMENT_INPUT = {
  name: 'Development',
  budgetAtCompletion: 20000,
  plannedProgressPercent: 50,
  actualProgressPercent: 40,
  actualCost: 10000,
};

function storedActivity(overrides: Partial<ActivityRecord> = {}): ActivityRecord {
  return {
    _id: activityId,
    projectId,
    ...DEVELOPMENT_INPUT,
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

describe('ActivitiesService', () => {
  const activityModel = {
    create: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findOneAndUpdate: jest.fn(),
    updateMany: jest.fn(),
  };
  const projectModel = { exists: jest.fn() };
  const service = new ActivitiesService(
    activityModel as unknown as Model<Activity>,
    projectModel as unknown as Model<Project>,
  );
  const activityOfProject = { _id: activityId, projectId };

  const projectExists = () => projectModel.exists.mockReturnValue(query({ _id: projectId }));
  const projectMissing = () => projectModel.exists.mockReturnValue(query(null));

  beforeEach(() => jest.resetAllMocks());

  describe('create', () => {
    it('stores the activity linked to its project', async () => {
      projectExists();
      activityModel.create.mockResolvedValue(storedActivity());

      const result = await service.create(projectId, DEVELOPMENT_INPUT);

      expect(activityModel.create).toHaveBeenCalledWith({ ...DEVELOPMENT_INPUT, projectId });
      expect(result).toMatchObject({
        id: activityId.toHexString(),
        projectId: projectId.toHexString(),
        ...DEVELOPMENT_INPUT,
      });
    });

    it('throws 404 and stores nothing when the project does not exist', async () => {
      projectMissing();

      await expect(service.create(projectId, DEVELOPMENT_INPUT)).rejects.toThrow(
        `Project ${projectId} not found`,
      );
      expect(activityModel.create).not.toHaveBeenCalled();
    });
  });

  describe('findAllByProject', () => {
    it('returns only that project’s activities, oldest first', async () => {
      projectExists();
      const sort = jest.fn().mockReturnValue(query([storedActivity(), storedActivity()]));
      activityModel.find.mockReturnValue({ sort });

      const result = await service.findAllByProject(projectId);

      expect(activityModel.find).toHaveBeenCalledWith({ projectId });
      expect(sort).toHaveBeenCalledWith({ createdAt: 'asc', _id: 'asc' });
      expect(result).toHaveLength(2);
    });

    it('throws 404 when the project does not exist', async () => {
      projectMissing();

      await expect(service.findAllByProject(projectId)).rejects.toThrow(NotFoundException);
    });
  });

  describe('findOne', () => {
    it('looks the activity up by both its id and its project id', async () => {
      activityModel.findOne.mockReturnValue(query(storedActivity()));

      const result = await service.findOne(projectId, activityId);

      expect(activityModel.findOne).toHaveBeenCalledWith(activityOfProject);
      expect(result.id).toBe(activityId.toHexString());
    });

    it('throws 404 when the activity is not in that project', async () => {
      activityModel.findOne.mockReturnValue(query(null));

      await expect(service.findOne(projectId, activityId)).rejects.toThrow(
        `Activity ${activityId} not found in project ${projectId}`,
      );
    });
  });

  describe('update', () => {
    it('updates the activity and runs the schema validators', async () => {
      activityModel.findOneAndUpdate.mockReturnValue(query(storedActivity({ actualCost: 12000 })));

      const result = await service.update(projectId, activityId, { actualCost: 12000 });

      expect(activityModel.findOneAndUpdate).toHaveBeenCalledWith(
        activityOfProject,
        { actualCost: 12000 },
        { returnDocument: 'after', runValidators: true },
      );
      expect(result.actualCost).toBe(12000);
    });

    it('throws 404 when the activity is not in that project', async () => {
      activityModel.findOneAndUpdate.mockReturnValue(query(null));

      await expect(service.update(projectId, activityId, { actualCost: 1 })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('soft-deletes the activity of that project by setting deletedAt', async () => {
      activityModel.findOneAndUpdate.mockReturnValue(query(storedActivity()));

      await expect(service.remove(projectId, activityId)).resolves.toBeUndefined();
      expect(activityModel.findOneAndUpdate).toHaveBeenCalledWith(activityOfProject, {
        deletedAt: expect.any(Date),
      });
    });

    it('throws 404 when the activity is not in that project or already deleted', async () => {
      activityModel.findOneAndUpdate.mockReturnValue(query(null));

      await expect(service.remove(projectId, activityId)).rejects.toThrow(NotFoundException);
    });
  });

  describe('softDeleteAllByProject', () => {
    it('marks the project’s active activities with the given deletedAt and returns how many', async () => {
      const deletedAt = new Date('2026-12-15T12:00:00Z');
      activityModel.updateMany.mockReturnValue(query({ modifiedCount: 3 }));

      await expect(service.softDeleteAllByProject(projectId, deletedAt)).resolves.toBe(3);
      expect(activityModel.updateMany).toHaveBeenCalledWith({ projectId }, { deletedAt });
    });
  });

  describe('restoreDeletedWithProject', () => {
    it('restores only the activities with the project’s deletedAt, looking at deleted ones', async () => {
      const deletedAt = new Date('2026-12-15T12:00:00Z');
      const update = query({ modifiedCount: 2 });
      activityModel.updateMany.mockReturnValue(update);

      await expect(service.restoreDeletedWithProject(projectId, deletedAt)).resolves.toBe(2);
      expect(activityModel.updateMany).toHaveBeenCalledWith(
        { projectId, deletedAt },
        { deletedAt: null },
      );
      expect(update.setOptions).toHaveBeenCalledWith(INCLUDE_DELETED);
    });
  });

  describe('restore', () => {
    const deletedAt = new Date('2026-12-15T12:00:00Z');

    it('restores a deleted activity of an active project', async () => {
      projectExists();
      const lookup = query(storedActivity({ deletedAt }));
      activityModel.findOne.mockReturnValue(lookup);
      activityModel.findOneAndUpdate.mockReturnValue(query(storedActivity()));

      const result = await service.restore(projectId, activityId);

      expect(lookup.setOptions).toHaveBeenCalledWith(INCLUDE_DELETED);
      expect(activityModel.findOneAndUpdate).toHaveBeenCalledWith(
        activityOfProject,
        { deletedAt: null },
        { returnDocument: 'after' },
      );
      expect(result.id).toBe(activityId.toHexString());
    });

    it('throws 404 when the project is deleted or missing', async () => {
      projectMissing();

      await expect(service.restore(projectId, activityId)).rejects.toThrow(
        `Project ${projectId} not found`,
      );
      expect(activityModel.findOneAndUpdate).not.toHaveBeenCalled();
    });

    it('throws 404 when the activity does not exist in that project', async () => {
      projectExists();
      activityModel.findOne.mockReturnValue(query(null));

      await expect(service.restore(projectId, activityId)).rejects.toThrow(NotFoundException);
    });

    it('throws 409 when the activity is not deleted', async () => {
      projectExists();
      activityModel.findOne.mockReturnValue(query(storedActivity()));

      await expect(service.restore(projectId, activityId)).rejects.toThrow(ConflictException);
      expect(activityModel.findOneAndUpdate).not.toHaveBeenCalled();
    });
  });
});
