import { PartialType } from '@nestjs/mapped-types';
import { CreateProjectDto } from './create-project.dto';

/** Same rules as creation, but every field is optional. */
export class UpdateProjectDto extends PartialType(CreateProjectDto) {}
