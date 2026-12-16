import { BadGatewayException, Injectable } from '@nestjs/common';
import { Types } from 'mongoose';
import { ActivitiesService } from '../activities/activities.service';
import { EvmClient } from '../evm-client/evm.client';
import {
  ProjectIndicatorsResponse,
  toEvmActivityInput,
  toProjectIndicatorsResponse,
} from './indicators-response.mapper';

@Injectable()
export class IndicatorsService {
  constructor(
    private readonly activitiesService: ActivitiesService,
    private readonly evmClient: EvmClient,
  ) {}

  /**
   * Indicators of the project's active activities and of the whole project.
   * 404 if the project is missing or deleted; 503 if evm-service is not available.
   */
  async getProjectIndicators(projectId: Types.ObjectId): Promise<ProjectIndicatorsResponse> {
    const activities = await this.activitiesService.findAllByProject(projectId);
    const evaluation = await this.evmClient.evaluate(activities.map(toEvmActivityInput));
    if (evaluation.activities.length !== activities.length) {
      throw new BadGatewayException(
        `evm-service returned ${evaluation.activities.length} results for ${activities.length} activities`,
      );
    }
    return toProjectIndicatorsResponse(projectId.toHexString(), activities, evaluation);
  }
}
