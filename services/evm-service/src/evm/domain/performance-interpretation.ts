import {
  CostStatus,
  FLOATING_POINT_TOLERANCE,
  PERFORMANCE_INDEX_TARGET,
  ScheduleStatus,
} from './evm.constants';
import { Indicator } from './evm.types';

interface StatusScale<Status> {
  aboveTarget: Status;
  onTarget: Status;
  belowTarget: Status;
  notAvailable: Status;
}

const COST_STATUS_SCALE: StatusScale<CostStatus> = {
  aboveTarget: CostStatus.UnderBudget,
  onTarget: CostStatus.OnBudget,
  belowTarget: CostStatus.OverBudget,
  notAvailable: CostStatus.NotAvailable,
};

const SCHEDULE_STATUS_SCALE: StatusScale<ScheduleStatus> = {
  aboveTarget: ScheduleStatus.AheadOfSchedule,
  onTarget: ScheduleStatus.OnSchedule,
  belowTarget: ScheduleStatus.BehindSchedule,
  notAvailable: ScheduleStatus.NotAvailable,
};

function interpretIndex<Status>(index: Indicator, scale: StatusScale<Status>): Status {
  if (index.value === null) {
    return scale.notAvailable;
  }
  const deviationFromTarget = index.value - PERFORMANCE_INDEX_TARGET;
  if (Math.abs(deviationFromTarget) <= FLOATING_POINT_TOLERANCE) {
    return scale.onTarget;
  }
  return deviationFromTarget > 0 ? scale.aboveTarget : scale.belowTarget;
}

/** CPI > 1: under budget · CPI = 1: on budget · CPI < 1: over budget. */
export function interpretCostPerformance(costPerformanceIndex: Indicator): CostStatus {
  return interpretIndex(costPerformanceIndex, COST_STATUS_SCALE);
}

/** SPI > 1: ahead · SPI = 1: on schedule · SPI < 1: behind. */
export function interpretSchedulePerformance(schedulePerformanceIndex: Indicator): ScheduleStatus {
  return interpretIndex(schedulePerformanceIndex, SCHEDULE_STATUS_SCALE);
}
