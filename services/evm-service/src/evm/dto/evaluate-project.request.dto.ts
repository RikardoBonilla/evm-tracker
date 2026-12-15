import { Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { MAX_PROGRESS_PERCENT, MIN_PROGRESS_PERCENT } from '../domain/evm.constants';
import { ActivityInput } from '../domain/evm.types';

const MIN_ACTUAL_COST = 0;

export class ActivityInputDto implements ActivityInput {
  @IsString()
  @IsNotEmpty()
  name!: string;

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

  @IsNumber()
  @Min(MIN_ACTUAL_COST)
  actualCost!: number;
}

export class EvaluateProjectRequestDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ActivityInputDto)
  activities!: ActivityInputDto[];
}
