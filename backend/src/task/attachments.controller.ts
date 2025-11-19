import {
  Controller,
  Get,
  Param,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { multerConfig } from './multer.config';

import { AttachmentsService } from './attachments.service';

import { JwtGuard } from '../auth/guards/jwt.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';

import { Permissions } from '../auth/decorators/permissions.decorator';

@Controller('tasks/:taskId/attachments')
@UseGuards(JwtGuard, PermissionsGuard)
export class AttachmentsController {
  constructor(private readonly attachmentsService: AttachmentsService) {}

  @Get()
  @Permissions('tasks.read')
  getAll(@Param('taskId') taskId: number) {
    return this.attachmentsService.findAll(taskId);
  }

  @Post()
  @Permissions('tasks.update')
  @UseInterceptors(FileInterceptor('file', multerConfig))
  upload(
    @Param('taskId') taskId: number,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.attachmentsService.addAttachment(taskId, file);
  }
}
