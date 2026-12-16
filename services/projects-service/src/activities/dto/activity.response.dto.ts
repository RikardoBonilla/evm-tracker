import { ApiProperty } from '@nestjs/swagger';
import { ActivityResponse } from '../activity-response.mapper';

/** Swagger schema of ActivityResponse. Soft delete data (deletedAt) is never returned. */
export class ActivityResponseDto implements ActivityResponse {
  @ApiProperty({
    description: 'Activity id (MongoDB ObjectId)',
    example: '6b1f0c2e9a1d4e5f6a7b8c9e',
  })
  id!: string;

  @ApiProperty({ description: 'Id of its project', example: '6b1f0c2e9a1d4e5f6a7b8c9d' })
  projectId!: string;

  @ApiProperty({ example: 'Development' })
  name!: string;

  @ApiProperty({ description: 'BAC', example: 20000 })
  budgetAtCompletion!: number;

  @ApiProperty({ description: 'Planned progress, 0 to 100', example: 50 })
  plannedProgressPercent!: number;

  @ApiProperty({ description: 'Actual progress, 0 to 100', example: 40 })
  actualProgressPercent!: number;

  @ApiProperty({ description: 'AC', example: 10000 })
  actualCost!: number;

  @ApiProperty({ example: '2026-12-15T12:00:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ example: '2026-12-15T12:00:00.000Z' })
  updatedAt!: Date;
}
