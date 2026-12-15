import { ApiProperty } from '@nestjs/swagger';

/** The body NestJS sends for every error. */
export class ErrorResponseDto {
  @ApiProperty({ description: 'HTTP status code', example: 404 })
  statusCode!: number;

  @ApiProperty({
    description: 'What went wrong. Validation errors list one message per invalid field.',
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
    example: 'Project 6b0000000000000000000000 not found',
  })
  message!: string | string[];

  @ApiProperty({ description: 'HTTP status text', example: 'Not Found' })
  error!: string;
}
