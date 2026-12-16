import { ApiProperty } from '@nestjs/swagger';

export class HealthResponseDto {
  @ApiProperty({ description: 'Always "ok" when the service answers.', example: 'ok' })
  status!: 'ok';
}
