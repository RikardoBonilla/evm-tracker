import { ApiProperty } from '@nestjs/swagger';
import { CostStatus, ScheduleStatus, UnavailableReason } from '../domain/evm.constants';

/** Swagger schemas for the response. The shape mirrors the domain types in evm.types.ts. */
export class IndicatorResponseDto {
  @ApiProperty({
    description: 'Indicator value rounded to 2 decimals, or null when it cannot be calculated.',
    type: Number,
    nullable: true,
    example: 0.98,
  })
  value!: number | null;

  @ApiProperty({
    description:
      'Why the value is null. NO_ACTUAL_COST: AC is 0. NO_PLANNED_VALUE: PV is 0. ' +
      'NO_EARNED_VALUE: CPI is 0, so EAC cannot be projected. NO_ACTIVITIES: the project has no activities. ' +
      'Always null when value is a number.',
    enum: UnavailableReason,
    enumName: 'UnavailableReason',
    nullable: true,
    example: null,
  })
  unavailableReason!: UnavailableReason | null;
}

export class PerformanceIndicatorsResponseDto {
  @ApiProperty({ description: 'BAC: total planned budget', example: 40000 })
  budgetAtCompletion!: number;

  @ApiProperty({ description: 'PV = planned % × BAC', example: 22000 })
  plannedValue!: number;

  @ApiProperty({ description: 'EV = completed % × BAC', example: 21000 })
  earnedValue!: number;

  @ApiProperty({ description: 'AC: cost actually incurred', example: 21500 })
  actualCost!: number;

  @ApiProperty({ description: 'CV = EV − AC. Negative means over budget.', example: -500 })
  costVariance!: number;

  @ApiProperty({ description: 'SV = EV − PV. Negative means behind schedule.', example: -1000 })
  scheduleVariance!: number;

  @ApiProperty({ description: 'CPI = EV / AC', type: IndicatorResponseDto })
  costPerformanceIndex!: IndicatorResponseDto;

  @ApiProperty({ description: 'SPI = EV / PV', type: IndicatorResponseDto })
  schedulePerformanceIndex!: IndicatorResponseDto;

  @ApiProperty({ description: 'EAC = BAC / CPI: expected total cost', type: IndicatorResponseDto })
  estimateAtCompletion!: IndicatorResponseDto;

  @ApiProperty({
    description: 'VAC = BAC − EAC: expected savings (+) or overrun (−)',
    type: IndicatorResponseDto,
  })
  varianceAtCompletion!: IndicatorResponseDto;

  @ApiProperty({
    description: 'CPI > 1 under budget, = 1 on budget, < 1 over budget',
    enum: CostStatus,
    enumName: 'CostStatus',
    example: CostStatus.OverBudget,
  })
  costStatus!: CostStatus;

  @ApiProperty({
    description: 'SPI > 1 ahead, = 1 on schedule, < 1 behind',
    enum: ScheduleStatus,
    enumName: 'ScheduleStatus',
    example: ScheduleStatus.BehindSchedule,
  })
  scheduleStatus!: ScheduleStatus;
}

export class ActivityEvaluationResponseDto extends PerformanceIndicatorsResponseDto {
  @ApiProperty({ description: 'Activity name, as sent in the request', example: 'Development' })
  name!: string;
}

export class ProjectEvaluationResponseDto {
  @ApiProperty({
    description: 'Indicators per activity, in the same order as the request',
    type: [ActivityEvaluationResponseDto],
  })
  activities!: ActivityEvaluationResponseDto[];

  @ApiProperty({
    description: 'Project indicators, calculated from the summed BAC, PV, EV and AC',
    type: PerformanceIndicatorsResponseDto,
  })
  project!: PerformanceIndicatorsResponseDto;
}

export class ErrorResponseDto {
  @ApiProperty({ description: 'HTTP status code', example: 400 })
  statusCode!: number;

  @ApiProperty({
    description: 'Error details. For validation errors, one message per invalid field.',
    type: [String],
    example: ['activities.0.plannedProgressPercent must not be greater than 100'],
  })
  message!: string[];

  @ApiProperty({ description: 'HTTP status name', example: 'Bad Request' })
  error!: string;
}
