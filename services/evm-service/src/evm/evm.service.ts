import { Injectable } from '@nestjs/common';
import { ActivityInput, ProjectEvaluation } from './domain/evm.types';
import { evaluateProject } from './domain/project-evaluation';
import { toEvaluationResponse } from './evaluation-response.mapper';

@Injectable()
export class EvmService {
  evaluate(activities: ActivityInput[]): ProjectEvaluation {
    return toEvaluationResponse(evaluateProject(activities));
  }
}
