import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsPositive, IsString, Max, MaxLength, Min } from 'class-validator';
import { TrimString } from '../../common/trim-string.transformer';
import {
  ACTIVITY_NAME_MAX_LENGTH,
  MAX_PROGRESS_PERCENT,
  MIN_ACTUAL_COST,
  MIN_PROGRESS_PERCENT,
} from '../activities.constants';
import { CreateActivityInput } from '../activity.types';

export class CreateActivityDto implements CreateActivityInput {
  @ApiProperty({
    description: 'Activity name. Spaces around it are removed; it cannot be empty.',
    example: 'Development',
    maxLength: ACTIVITY_NAME_MAX_LENGTH,
  })
  @TrimString()
  @IsString()
  @IsNotEmpty()
  @MaxLength(ACTIVITY_NAME_MAX_LENGTH)
  name!: string;

  /** BAC: a budget of 0 is not a real activity. */
  @ApiProperty({
    description: 'BAC: total planned budget of the activity. Must be greater than 0.',
    example: 20000,
    minimum: 0,
    exclusiveMinimum: true,
  })
  @IsNumber()
  @IsPositive()
  budgetAtCompletion!: number;

  @ApiProperty({
    description: 'Progress the plan expects at the cut-off date, from 0 to 100.',
    example: 50,
    minimum: MIN_PROGRESS_PERCENT,
    maximum: MAX_PROGRESS_PERCENT,
  })
  @IsNumber()
  @Min(MIN_PROGRESS_PERCENT)
  @Max(MAX_PROGRESS_PERCENT)
  plannedProgressPercent!: number;

  @ApiProperty({
    description: 'Progress actually completed at the cut-off date, from 0 to 100.',
    example: 40,
    minimum: MIN_PROGRESS_PERCENT,
    maximum: MAX_PROGRESS_PERCENT,
  })
  @IsNumber()
  @Min(MIN_PROGRESS_PERCENT)
  @Max(MAX_PROGRESS_PERCENT)
  actualProgressPercent!: number;

  /** AC: cost incurred up to the cut-off date. */
  @ApiProperty({
    description: 'AC: cost actually incurred up to the cut-off date. Cannot be negative.',
    example: 10000,
    minimum: MIN_ACTUAL_COST,
  })
  @IsNumber()
  @Min(MIN_ACTUAL_COST)
  actualCost!: number;
}
