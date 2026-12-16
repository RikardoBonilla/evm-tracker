import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ProjectEvaluation } from './domain/evm.types';
import { EvaluateProjectRequestDto } from './dto/evaluate-project.request.dto';
import {
  ErrorResponseDto,
  ProjectEvaluationResponseDto,
} from './dto/evaluate-project.response.dto';
import { EvmService } from './evm.service';

@ApiTags('EVM')
@Controller('evm')
export class EvmController {
  constructor(private readonly evmService: EvmService) {}

  @Post('evaluate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Calculate Earned Value indicators',
    description:
      'Calculates PV, EV, CV, SV, CPI, SPI, EAC and VAC for each activity and for the project, ' +
      'plus the CPI and SPI interpretation. Nothing is stored. Project indicators come from the ' +
      'summed base values, not from averaging the activity ratios. Indicators that cannot be ' +
      'calculated (division by zero) are null, with a reason code.',
  })
  @ApiOkResponse({ description: 'Indicators calculated', type: ProjectEvaluationResponseDto })
  @ApiBadRequestResponse({
    description:
      'Invalid input: missing activities list, negative values, BAC not greater than 0, ' +
      'percentages outside 0–100, wrong types or unknown fields',
    type: ErrorResponseDto,
  })
  @ApiInternalServerErrorResponse({ description: 'Unexpected server error' })
  evaluate(@Body() request: EvaluateProjectRequestDto): ProjectEvaluation {
    return this.evmService.evaluate(request.activities);
  }
}
