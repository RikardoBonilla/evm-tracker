import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { TrimString } from '../../common/trim-string.transformer';
import { CreateProjectInput } from '../project.types';
import { PROJECT_DESCRIPTION_MAX_LENGTH, PROJECT_NAME_MAX_LENGTH } from '../projects.constants';

export class CreateProjectDto implements CreateProjectInput {
  @ApiProperty({
    description: 'Project name. Spaces around it are removed; it cannot be empty.',
    example: 'Corporate website',
    maxLength: PROJECT_NAME_MAX_LENGTH,
  })
  @TrimString()
  @IsString()
  @IsNotEmpty()
  @MaxLength(PROJECT_NAME_MAX_LENGTH)
  name!: string;

  @ApiPropertyOptional({
    description: 'Free text. Spaces around it are removed. Defaults to an empty string.',
    example: 'New website with a customer portal',
    maxLength: PROJECT_DESCRIPTION_MAX_LENGTH,
  })
  @TrimString()
  @IsOptional()
  @IsString()
  @MaxLength(PROJECT_DESCRIPTION_MAX_LENGTH)
  description?: string;
}
