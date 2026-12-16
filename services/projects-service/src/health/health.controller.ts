import { Controller, Get } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '../common/swagger/error-response.dto';
import { HealthResponseDto } from './health.response.dto';
import { HealthService } from './health.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({
    summary: 'Check that the service and MongoDB are up',
    description:
      'Pings MongoDB. Used by the Docker health check. evm-service is not checked: without it ' +
      'only the indicators fail (503), and the rest of the API keeps working.',
  })
  @ApiOkResponse({ description: 'The service and MongoDB are up.', type: HealthResponseDto })
  @ApiServiceUnavailableResponse({
    description: 'MongoDB is not connected or did not answer the ping in time.',
    type: ErrorResponseDto,
  })
  check(): Promise<HealthResponseDto> {
    return this.healthService.check();
  }
}
