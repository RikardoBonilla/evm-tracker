import { ConflictException, NotFoundException } from '@nestjs/common';
import { Types } from 'mongoose';

export function activityNotFound(
  projectId: Types.ObjectId,
  activityId: Types.ObjectId,
): NotFoundException {
  return new NotFoundException(`Activity ${activityId} not found in project ${projectId}`);
}

export function activityNotDeleted(activityId: Types.ObjectId): ConflictException {
  return new ConflictException(`Activity ${activityId} is not deleted`);
}
