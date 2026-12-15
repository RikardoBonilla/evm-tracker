import { PartialType } from '@nestjs/mapped-types';
import { CreateActivityDto } from './create-activity.dto';

/** Same rules as creation, but every field is optional. */
export class UpdateActivityDto extends PartialType(CreateActivityDto) {}
