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
  ApiInvalidBody,
  ApiInvalidId,
  ApiNotDeleted,
  ApiNotFound,
  ApiProjectIdParam,
} from '../common/swagger/api-docs.decorators';
import { CreateProjectDto } from './dto/create-project.dto';
import { ProjectResponseDto } from './dto/project.response.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectResponse } from './project-response.mapper';
import { ProjectsService } from './projects.service';

const PROJECT_NOT_FOUND = 'The project does not exist or is deleted.';

@ApiTags('Projects')
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a project' })
  @ApiCreatedResponse({ description: 'The created project.', type: ProjectResponseDto })
  @ApiInvalidBody()
  create(@Body() request: CreateProjectDto): Promise<ProjectResponse> {
    return this.projectsService.create(request);
  }

  @Get()
  @ApiOperation({
    summary: 'List projects',
    description: 'Active projects only, newest first. Deleted projects are left out.',
  })
  @ApiOkResponse({ description: 'The active projects.', type: [ProjectResponseDto] })
  findAll(): Promise<ProjectResponse[]> {
    return this.projectsService.findAll();
  }

  @Get(':id')
  @ApiProjectIdParam('id')
  @ApiOperation({ summary: 'Get a project' })
  @ApiOkResponse({ description: 'The project.', type: ProjectResponseDto })
  @ApiInvalidId()
  @ApiNotFound(PROJECT_NOT_FOUND)
  findOne(@Param('id', ParseObjectIdPipe) id: Types.ObjectId): Promise<ProjectResponse> {
    return this.projectsService.findOne(id);
  }

  @Patch(':id')
  @ApiProjectIdParam('id')
  @ApiOperation({
    summary: 'Update a project',
    description: 'Send only the fields to change. A deleted project cannot be updated.',
  })
  @ApiOkResponse({ description: 'The updated project.', type: ProjectResponseDto })
  @ApiInvalidBody()
  @ApiNotFound(PROJECT_NOT_FOUND)
  update(
    @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
    @Body() request: UpdateProjectDto,
  ): Promise<ProjectResponse> {
    return this.projectsService.update(id, request);
  }

  @Delete(':id')
  @ApiProjectIdParam('id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a project (soft delete)',
    description:
      'Sets deletedAt on the project and on its active activities, all with the same timestamp. ' +
      'Nothing is removed from the database; restore brings them back.',
  })
  @ApiNoContentResponse({ description: 'The project and its activities are deleted.' })
  @ApiInvalidId()
  @ApiNotFound('The project does not exist or is already deleted.')
  remove(@Param('id', ParseObjectIdPipe) id: Types.ObjectId): Promise<void> {
    return this.projectsService.remove(id);
  }

  @Post(':id/restore')
  @ApiProjectIdParam('id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Restore a deleted project',
    description:
      'Restores the project and only the activities deleted together with it (same deletedAt). ' +
      'Activities deleted on their own before the project stay deleted.',
  })
  @ApiOkResponse({ description: 'The restored project.', type: ProjectResponseDto })
  @ApiInvalidId()
  @ApiNotFound('The project never existed.')
  @ApiNotDeleted('The project is not deleted.')
  restore(@Param('id', ParseObjectIdPipe) id: Types.ObjectId): Promise<ProjectResponse> {
    return this.projectsService.restore(id);
  }
}
