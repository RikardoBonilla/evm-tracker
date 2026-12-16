import { ApiProperty } from '@nestjs/swagger';
import {
  COST_STATUSES,
  CostStatus,
  EvmIndicator,
  EvmPerformanceIndicators,
  SCHEDULE_STATUSES,
  ScheduleStatus,
  UNAVAILABLE_REASONS,
  UnavailableReason,
} from '../../evm-client/evm.types';
import { ActivityIndicators, ProjectIndicatorsResponse } from '../indicators-response.mapper';

/** Swagger schemas of the indicators response. Values arrive from evm-service rounded to 2 decimals. */
export class IndicatorDto implements EvmIndicator {
  @ApiProperty({
    description: 'The value, or null when it cannot be calculated.',
    type: Number,
    nullable: true,
    example: 0.98,
  })
  value!: number | null;

  @ApiProperty({
    description:
      'Why value is null (null when there is a value). NO_ACTIVITIES: the project has no active ' +
      'activities. NO_ACTUAL_COST: AC is 0, so CPI cannot be calculated. NO_PLANNED_VALUE: PV is 0, ' +
      'so SPI cannot be calculated. NO_EARNED_VALUE: CPI is 0, so EAC and VAC cannot be projected.',
    enum: UNAVAILABLE_REASONS,
    enumName: 'UnavailableReason',
    nullable: true,
    example: null,
  })
  unavailableReason!: UnavailableReason | null;
}

export class PerformanceIndicatorsDto implements EvmPerformanceIndicators {
  @ApiProperty({ description: 'BAC: total planned budget', example: 40000 })
  budgetAtCompletion!: number;

  @ApiProperty({ description: 'PV = planned % × BAC', example: 22000 })
  plannedValue!: number;

  @ApiProperty({ description: 'EV = actual % × BAC', example: 21000 })
  earnedValue!: number;

  @ApiProperty({ description: 'AC: cost actually incurred', example: 21500 })
  actualCost!: number;

  @ApiProperty({ description: 'CV = EV − AC. Negative means over budget.', example: -500 })
  costVariance!: number;

  @ApiProperty({ description: 'SV = EV − PV. Negative means behind schedule.', example: -1000 })
  scheduleVariance!: number;

  @ApiProperty({
    description: 'CPI = EV / AC. Above 1: under budget. Below 1: over budget.',
    type: IndicatorDto,
  })
  costPerformanceIndex!: IndicatorDto;

  @ApiProperty({
    description: 'SPI = EV / PV. Above 1: ahead of schedule. Below 1: behind schedule.',
    type: IndicatorDto,
  })
  schedulePerformanceIndex!: IndicatorDto;

  @ApiProperty({ description: 'EAC = BAC / CPI: expected total cost', type: IndicatorDto })
  estimateAtCompletion!: IndicatorDto;

  @ApiProperty({
    description: 'VAC = BAC − EAC. Negative: expected to finish over budget.',
    type: IndicatorDto,
  })
  varianceAtCompletion!: IndicatorDto;

  @ApiProperty({
    description: 'Interpretation of CPI. NOT_AVAILABLE when CPI is null.',
    enum: COST_STATUSES,
    enumName: 'CostStatus',
    example: 'OVER_BUDGET',
  })
  costStatus!: CostStatus;

  @ApiProperty({
    description: 'Interpretation of SPI. NOT_AVAILABLE when SPI is null.',
    enum: SCHEDULE_STATUSES,
    enumName: 'ScheduleStatus',
    example: 'BEHIND_SCHEDULE',
  })
  scheduleStatus!: ScheduleStatus;
}

export class ActivityIndicatorsDto extends PerformanceIndicatorsDto implements ActivityIndicators {
  @ApiProperty({
    description: 'Activity id (MongoDB ObjectId)',
    example: '6b1f0c2e9a1d4e5f6a7b8c9e',
  })
  activityId!: string;

  @ApiProperty({ example: 'Development' })
  name!: string;
}

export class ProjectIndicatorsResponseDto implements ProjectIndicatorsResponse {
  @ApiProperty({
    description: 'Project id (MongoDB ObjectId)',
    example: '6b1f0c2e9a1d4e5f6a7b8c9d',
  })
  projectId!: string;

  @ApiProperty({
    description: 'Indicators of each active activity, in the order they were added.',
    type: [ActivityIndicatorsDto],
  })
  activities!: ActivityIndicatorsDto[];

  @ApiProperty({
    description:
      'Indicators of the whole project. BAC, PV, EV and AC are the sums of its activities; ' +
      'the indices are calculated from those sums, never averaged.',
    type: PerformanceIndicatorsDto,
  })
  project!: PerformanceIndicatorsDto;
}
