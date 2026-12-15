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
import { Types } from 'mongoose';
import { ActivitiesService } from './activities.service';
import { ActivityResponse } from './activity-response.mapper';
import { CreateActivityDto } from './dto/create-activity.dto';
import { UpdateActivityDto } from './dto/update-activity.dto';

@Controller('projects/:projectId/activities')
export class ActivitiesController {
  constructor(private readonly activitiesService: ActivitiesService) {}

  @Post()
  create(
    @Param('projectId', ParseObjectIdPipe) projectId: Types.ObjectId,
    @Body() request: CreateActivityDto,
  ): Promise<ActivityResponse> {
    return this.activitiesService.create(projectId, request);
  }

  @Get()
  findAll(
    @Param('projectId', ParseObjectIdPipe) projectId: Types.ObjectId,
  ): Promise<ActivityResponse[]> {
    return this.activitiesService.findAllByProject(projectId);
  }

  @Get(':activityId')
  findOne(
    @Param('projectId', ParseObjectIdPipe) projectId: Types.ObjectId,
    @Param('activityId', ParseObjectIdPipe) activityId: Types.ObjectId,
  ): Promise<ActivityResponse> {
    return this.activitiesService.findOne(projectId, activityId);
  }

  @Patch(':activityId')
  update(
    @Param('projectId', ParseObjectIdPipe) projectId: Types.ObjectId,
    @Param('activityId', ParseObjectIdPipe) activityId: Types.ObjectId,
    @Body() request: UpdateActivityDto,
  ): Promise<ActivityResponse> {
    return this.activitiesService.update(projectId, activityId, request);
  }

  @Delete(':activityId')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param('projectId', ParseObjectIdPipe) projectId: Types.ObjectId,
    @Param('activityId', ParseObjectIdPipe) activityId: Types.ObjectId,
  ): Promise<void> {
    return this.activitiesService.remove(projectId, activityId);
  }

  @Post(':activityId/restore')
  @HttpCode(HttpStatus.OK)
  restore(
    @Param('projectId', ParseObjectIdPipe) projectId: Types.ObjectId,
    @Param('activityId', ParseObjectIdPipe) activityId: Types.ObjectId,
  ): Promise<ActivityResponse> {
    return this.activitiesService.restore(projectId, activityId);
  }
}
