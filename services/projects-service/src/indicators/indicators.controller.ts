import { Controller, Get, Param } from '@nestjs/common';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { ProjectIndicatorsResponse } from './indicators-response.mapper';
import { IndicatorsService } from './indicators.service';

@Controller('projects/:projectId/indicators')
export class IndicatorsController {
  constructor(private readonly indicatorsService: IndicatorsService) {}

  @Get()
  getProjectIndicators(
    @Param('projectId', ParseObjectIdPipe) projectId: Types.ObjectId,
  ): Promise<ProjectIndicatorsResponse> {
    return this.indicatorsService.getProjectIndicators(projectId);
  }
}
