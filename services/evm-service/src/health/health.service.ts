import { Injectable } from '@nestjs/common';
import { HealthResponseDto } from './health.response.dto';

@Injectable()
export class HealthService {
  /** evm-service has no database or other dependency: answering is being healthy. */
  check(): HealthResponseDto {
    return { status: 'ok' };
  }
}
