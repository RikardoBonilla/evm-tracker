import { ApiProperty } from '@nestjs/swagger';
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
  @ApiProperty({ description: 'Activity name', example: 'Development' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({
    description: 'BAC: total planned budget of the activity. Must be greater than 0.',
    example: 20000,
    exclusiveMinimum: true,
    minimum: 0,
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

  @ApiProperty({
    description: 'AC: cost actually incurred up to the cut-off date. Cannot be negative.',
    example: 10000,
    minimum: MIN_ACTUAL_COST,
  })
  @IsNumber()
  @Min(MIN_ACTUAL_COST)
  actualCost!: number;
}

export class EvaluateProjectRequestDto {
  @ApiProperty({
    description: 'Activities of the project. An empty list is valid and returns NO_ACTIVITIES.',
    type: [ActivityInputDto],
    example: [
      {
        name: 'Design',
        budgetAtCompletion: 10000,
        plannedProgressPercent: 100,
        actualProgressPercent: 100,
        actualCost: 9000,
      },
      {
        name: 'Development',
        budgetAtCompletion: 20000,
        plannedProgressPercent: 50,
        actualProgressPercent: 40,
        actualCost: 10000,
      },
      {
        name: 'Testing',
        budgetAtCompletion: 10000,
        plannedProgressPercent: 20,
        actualProgressPercent: 30,
        actualCost: 2500,
      },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ActivityInputDto)
  activities!: ActivityInputDto[];
}
