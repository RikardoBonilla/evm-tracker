import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { HealthResponseDto } from './health.response.dto';
import { HealthService } from './health.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({
    summary: 'Check that the service is up',
    description: 'Used by the Docker health check. The service has no dependencies to check.',
  })
  @ApiOkResponse({ description: 'The service is up.', type: HealthResponseDto })
  check(): HealthResponseDto {
    return this.healthService.check();
  }
}
