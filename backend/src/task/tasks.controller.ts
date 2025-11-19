import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
  Req,
} from '@nestjs/common';

import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { UpdateStatusDto } from './dto/update-status.dto';

import { JwtGuard } from '../auth/guards/jwt.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

import { Permissions } from '../auth/decorators/permissions.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RoleEnum } from '../common/constants/roles';

@Controller('tasks')
@UseGuards(JwtGuard, RolesGuard, PermissionsGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  @Permissions('tasks.read')
  findAll() {
    return this.tasksService.findAll();
  }

  @Get(':id')
  @Permissions('tasks.read')
  findOne(@Param('id') id: number) {
    return this.tasksService.findOne(id);
  }

  @Post()
  @Permissions('tasks.create')
  create(@Body() dto: CreateTaskDto, @Req() req) {
    return this.tasksService.create(dto, req.user);
  }

  @Patch(':id')
  @Permissions('tasks.update')
  update(@Param('id') id: number, @Body() dto: UpdateTaskDto, @Req() req) {
    return this.tasksService.update(id, dto, req.user);
  }

  @Patch(':id/status')
  @Permissions('tasks.update')
  updateStatus(
    @Param('id') id: number,
    @Body() dto: UpdateStatusDto,
    @Req() req,
  ) {
    return this.tasksService.updateStatus(id, dto, req.user);
  }
}
