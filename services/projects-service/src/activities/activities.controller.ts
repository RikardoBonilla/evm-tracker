import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Types } from 'mongoose';
import {
  ApiActivityIdParam,
  ApiInvalidBody,
  ApiInvalidId,
  ApiNotDeleted,
  ApiNotFound,
  ApiProjectIdParam,
} from '../common/swagger/api-docs.decorators';
import { ActivitiesService } from './activities.service';
import { ActivityResponse } from './activity-response.mapper';
import { ActivityResponseDto } from './dto/activity.response.dto';
import { CreateActivityDto } from './dto/create-activity.dto';
import { UpdateActivityDto } from './dto/update-activity.dto';

const PROJECT_NOT_FOUND = 'The project does not exist or is deleted.';
const ACTIVITY_NOT_FOUND =
  'The project does not exist or is deleted, or the activity does not exist in it or is deleted.';

@ApiTags('Activities')
@ApiProjectIdParam()
@Controller('projects/:projectId/activities')
export class ActivitiesController {
  constructor(private readonly activitiesService: ActivitiesService) {}

  @Post()
  @ApiOperation({
    summary: 'Add an activity to a project',
    description: 'BAC greater than 0, progress from 0 to 100, actual cost not negative.',
  })
  @ApiCreatedResponse({ description: 'The created activity.', type: ActivityResponseDto })
  @ApiInvalidBody()
  @ApiNotFound(PROJECT_NOT_FOUND)
  create(
    @Param('projectId', ParseObjectIdPipe) projectId: Types.ObjectId,
    @Body() request: CreateActivityDto,
  ): Promise<ActivityResponse> {
    return this.activitiesService.create(projectId, request);
  }

  @Get()
  @ApiOperation({
    summary: 'List the activities of a project',
    description: 'Active activities only, in the order they were added.',
  })
  @ApiOkResponse({ description: 'The active activities.', type: [ActivityResponseDto] })
  @ApiInvalidId()
  @ApiNotFound(PROJECT_NOT_FOUND)
  findAll(
    @Param('projectId', ParseObjectIdPipe) projectId: Types.ObjectId,
  ): Promise<ActivityResponse[]> {
    return this.activitiesService.findAllByProject(projectId);
  }

  @Get(':activityId')
  @ApiActivityIdParam()
  @ApiOperation({ summary: 'Get an activity' })
  @ApiOkResponse({ description: 'The activity.', type: ActivityResponseDto })
  @ApiInvalidId()
  @ApiNotFound(ACTIVITY_NOT_FOUND)
  findOne(
    @Param('projectId', ParseObjectIdPipe) projectId: Types.ObjectId,
    @Param('activityId', ParseObjectIdPipe) activityId: Types.ObjectId,
  ): Promise<ActivityResponse> {
    return this.activitiesService.findOne(projectId, activityId);
  }

  @Patch(':activityId')
  @ApiActivityIdParam()
  @ApiOperation({
    summary: 'Update an activity',
    description: 'Send only the fields to change. The same rules as creation apply.',
  })
  @ApiOkResponse({ description: 'The updated activity.', type: ActivityResponseDto })
  @ApiInvalidBody()
  @ApiNotFound(ACTIVITY_NOT_FOUND)
  update(
    @Param('projectId', ParseObjectIdPipe) projectId: Types.ObjectId,
    @Param('activityId', ParseObjectIdPipe) activityId: Types.ObjectId,
    @Body() request: UpdateActivityDto,
  ): Promise<ActivityResponse> {
    return this.activitiesService.update(projectId, activityId, request);
  }

  @Delete(':activityId')
  @ApiActivityIdParam()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete an activity (soft delete)',
    description: 'Sets deletedAt. Nothing is removed from the database; restore brings it back.',
  })
  @ApiNoContentResponse({ description: 'The activity is deleted.' })
  @ApiInvalidId()
  @ApiNotFound(ACTIVITY_NOT_FOUND)
  remove(
    @Param('projectId', ParseObjectIdPipe) projectId: Types.ObjectId,
    @Param('activityId', ParseObjectIdPipe) activityId: Types.ObjectId,
  ): Promise<void> {
    return this.activitiesService.remove(projectId, activityId);
  }

  @Post(':activityId/restore')
  @ApiActivityIdParam()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Restore a deleted activity',
    description:
      'Only while its project is active. If the project is deleted, restore the project instead: ' +
      'that also brings back the activities deleted with it.',
  })
  @ApiOkResponse({ description: 'The restored activity.', type: ActivityResponseDto })
  @ApiInvalidId()
  @ApiNotFound('The project is deleted or does not exist, or the activity never existed in it.')
  @ApiNotDeleted('The activity is not deleted.')
  restore(
    @Param('projectId', ParseObjectIdPipe) projectId: Types.ObjectId,
    @Param('activityId', ParseObjectIdPipe) activityId: Types.ObjectId,
  ): Promise<ActivityResponse> {
    return this.activitiesService.restore(projectId, activityId);
  }
}
