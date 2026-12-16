import { ConflictException, NotFoundException } from '@nestjs/common';
import { Types } from 'mongoose';

/** Shared by the projects and activities services, so both report a missing project the same way. */
export function projectNotFound(projectId: Types.ObjectId): NotFoundException {
  return new NotFoundException(`Project ${projectId} not found`);
}

export function projectNotDeleted(projectId: Types.ObjectId): ConflictException {
  return new ConflictException(`Project ${projectId} is not deleted`);
}
