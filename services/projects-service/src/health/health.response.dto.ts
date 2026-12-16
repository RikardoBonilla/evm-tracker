import { ApiProperty } from '@nestjs/swagger';

export class HealthResponseDto {
  @ApiProperty({ description: '"ok" when the service and its database work.', example: 'ok' })
  status!: 'ok';

  @ApiProperty({ description: 'MongoDB answered a ping.', example: 'up' })
  database!: 'up';
}
