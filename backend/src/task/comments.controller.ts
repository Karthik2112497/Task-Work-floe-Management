import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';

import { JwtGuard } from '../auth/guards/jwt.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';

import { Permissions } from '../auth/decorators/permissions.decorator';

@Controller('tasks/:taskId/comments')
@UseGuards(JwtGuard, PermissionsGuard)
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get()
  @Permissions('tasks.read')
  getComments(@Param('taskId') taskId: number) {
    return this.commentsService.findAll(taskId);
  }

  @Post()
  @Permissions('tasks.update')
  createComment(
    @Param('taskId') taskId: number,
    @Body() dto: CreateCommentDto,
    @Req() req,
  ) {
    return this.commentsService.create(taskId, dto, req.user);
  }
}
