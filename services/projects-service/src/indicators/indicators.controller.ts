import { Controller, Get, Param } from '@nestjs/common';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Types } from 'mongoose';
import {
  ApiEvmServiceErrors,
  ApiInvalidId,
  ApiNotFound,
  ApiProjectIdParam,
} from '../common/swagger/api-docs.decorators';
import { ProjectIndicatorsResponseDto } from './dto/project-indicators.response.dto';
import { ProjectIndicatorsResponse } from './indicators-response.mapper';
import { IndicatorsService } from './indicators.service';

@ApiTags('Indicators')
@Controller('projects/:projectId/indicators')
export class IndicatorsController {
  constructor(private readonly indicatorsService: IndicatorsService) {}

  @Get()
  @ApiProjectIdParam()
  @ApiOperation({
    summary: 'Get the EVM indicators of a project',
    description:
      'PV, EV, AC, CV, SV, CPI, SPI, EAC and VAC for each active activity and for the whole ' +
      'project, with the CPI and SPI interpretation. Deleted activities are left out. ' +
      'Calculated by evm-service on every request.',
  })
  @ApiOkResponse({ description: 'The indicators.', type: ProjectIndicatorsResponseDto })
  @ApiInvalidId()
  @ApiNotFound('The project does not exist or is deleted. evm-service is not called.')
  @ApiEvmServiceErrors()
  getProjectIndicators(
    @Param('projectId', ParseObjectIdPipe) projectId: Types.ObjectId,
  ): Promise<ProjectIndicatorsResponse> {
    return this.indicatorsService.getProjectIndicators(projectId);
  }
}
