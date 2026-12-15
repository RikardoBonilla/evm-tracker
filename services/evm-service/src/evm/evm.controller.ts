import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ProjectEvaluation } from './domain/evm.types';
import { EvaluateProjectRequestDto } from './dto/evaluate-project.request.dto';
import { EvmService } from './evm.service';

@Controller('evm')
export class EvmController {
  constructor(private readonly evmService: EvmService) {}

  @Post('evaluate')
  @HttpCode(HttpStatus.OK)
  evaluate(@Body() request: EvaluateProjectRequestDto): ProjectEvaluation {
    return this.evmService.evaluate(request.activities);
  }
}
