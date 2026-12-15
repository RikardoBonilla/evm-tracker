import { ApiProperty } from '@nestjs/swagger';
import { ProjectResponse } from '../project-response.mapper';

/** Swagger schema of ProjectResponse. Soft delete data (deletedAt) is never returned. */
export class ProjectResponseDto implements ProjectResponse {
  @ApiProperty({
    description: 'Project id (MongoDB ObjectId)',
    example: '6b1f0c2e9a1d4e5f6a7b8c9d',
  })
  id!: string;

  @ApiProperty({ example: 'Corporate website' })
  name!: string;

  @ApiProperty({ example: 'New website with a customer portal' })
  description!: string;

  @ApiProperty({ example: '2026-12-15T12:00:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ example: '2026-12-15T12:00:00.000Z' })
  updatedAt!: Date;
}
