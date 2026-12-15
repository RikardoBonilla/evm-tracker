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
  @TrimString()
  @IsString()
  @IsNotEmpty()
  @MaxLength(ACTIVITY_NAME_MAX_LENGTH)
  name!: string;

  /** BAC: a budget of 0 is not a real activity. */
  @IsNumber()
  @IsPositive()
  budgetAtCompletion!: number;

  @IsNumber()
  @Min(MIN_PROGRESS_PERCENT)
  @Max(MAX_PROGRESS_PERCENT)
  plannedProgressPercent!: number;

  @IsNumber()
  @Min(MIN_PROGRESS_PERCENT)
  @Max(MAX_PROGRESS_PERCENT)
  actualProgressPercent!: number;

  /** AC: cost incurred up to the cut-off date. */
  @IsNumber()
  @Min(MIN_ACTUAL_COST)
  actualCost!: number;
}
