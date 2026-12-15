import {
  BadGatewayException,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { ActivitiesService } from '../activities/activities.service';
import { ActivityResponse } from '../activities/activity-response.mapper';
import { EvmClient } from '../evm-client/evm.client';
import { EvmEvaluation, EvmPerformanceIndicators } from '../evm-client/evm.types';
import { IndicatorsService } from './indicators.service';

const projectId = new Types.ObjectId();
const NOW = new Date('2026-12-15T12:00:00Z');

function activity(name: string, values: Partial<ActivityResponse>): ActivityResponse {
  return {
    id: new Types.ObjectId().toHexString(),
    projectId: projectId.toHexString(),
    name,
    budgetAtCompletion: 10000,
    plannedProgressPercent: 0,
    actualProgressPercent: 0,
    actualCost: 0,
    createdAt: NOW,
    updatedAt: NOW,
    ...values,
  };
}

const DESIGN = activity('Design', {
  plannedProgressPercent: 100,
  actualProgressPercent: 100,
  actualCost: 9000,
});
const DEVELOPMENT = activity('Development', {
  budgetAtCompletion: 20000,
  plannedProgressPercent: 50,
  actualProgressPercent: 40,
  actualCost: 10000,
});

function indicators(values: Partial<EvmPerformanceIndicators>): EvmPerformanceIndicators {
  return {
    costStatus: 'ON_BUDGET',
    scheduleStatus: 'ON_SCHEDULE',
    ...values,
  } as EvmPerformanceIndicators;
}

describe('IndicatorsService', () => {
  const activitiesService = { findAllByProject: jest.fn() };
  const evmClient = { evaluate: jest.fn() };
  const service = new IndicatorsService(
    activitiesService as unknown as ActivitiesService,
    evmClient as unknown as EvmClient,
  );

  beforeEach(() => jest.resetAllMocks());

  it('sends only the EVM inputs of the active activities and matches results by position', async () => {
    const evaluation: EvmEvaluation = {
      activities: [
        { name: 'Design', ...indicators({ earnedValue: 10000, costStatus: 'UNDER_BUDGET' }) },
        { name: 'Development', ...indicators({ earnedValue: 8000, costStatus: 'OVER_BUDGET' }) },
      ],
      project: indicators({ earnedValue: 18000 }),
    };
    activitiesService.findAllByProject.mockResolvedValue([DESIGN, DEVELOPMENT]);
    evmClient.evaluate.mockResolvedValue(evaluation);

    const result = await service.getProjectIndicators(projectId);

    expect(evmClient.evaluate).toHaveBeenCalledWith([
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
    ]);
    expect(result.projectId).toBe(projectId.toHexString());
    expect(
      result.activities.map(({ activityId, earnedValue }) => [activityId, earnedValue]),
    ).toEqual([
      [DESIGN.id, 10000],
      [DEVELOPMENT.id, 8000],
    ]);
    expect(result.project).toBe(evaluation.project);
  });

  it('a project without activities is still evaluated (evm-service answers NO_ACTIVITIES)', async () => {
    activitiesService.findAllByProject.mockResolvedValue([]);
    evmClient.evaluate.mockResolvedValue({ activities: [], project: indicators({}) });

    const result = await service.getProjectIndicators(projectId);

    expect(evmClient.evaluate).toHaveBeenCalledWith([]);
    expect(result.activities).toEqual([]);
  });

  it('404 for a missing or deleted project, without calling evm-service', async () => {
    activitiesService.findAllByProject.mockRejectedValue(new NotFoundException());

    await expect(service.getProjectIndicators(projectId)).rejects.toThrow(NotFoundException);
    expect(evmClient.evaluate).not.toHaveBeenCalled();
  });

  it('passes on the 503 when evm-service is not available', async () => {
    activitiesService.findAllByProject.mockResolvedValue([DESIGN]);
    evmClient.evaluate.mockRejectedValue(new ServiceUnavailableException());

    await expect(service.getProjectIndicators(projectId)).rejects.toThrow(
      ServiceUnavailableException,
    );
  });

  it('502 when evm-service returns a different number of results than activities sent', async () => {
    activitiesService.findAllByProject.mockResolvedValue([DESIGN, DEVELOPMENT]);
    evmClient.evaluate.mockResolvedValue({ activities: [], project: indicators({}) });

    await expect(service.getProjectIndicators(projectId)).rejects.toThrow(
      new BadGatewayException('evm-service returned 0 results for 2 activities'),
    );
  });
});
