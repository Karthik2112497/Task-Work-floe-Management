import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';

import { CommentsController } from './comments.controller';

import { AttachmentsController } from './attachments.controller';
import { AttachmentsService } from './attachments.service';

import { Task } from './task.entity';
import { TaskHistory } from './task-history.entity';
import { Comment } from './task-comment.entity';
import { Attachment } from './task-attachment.entity';
import { User } from '../users/users.entity';
import { CommentsService } from './comments.service';
import { NotificationsService } from '../notifications/notifications.service';


@Module({
  imports: [
    TypeOrmModule.forFeature([
      Task,
      TaskHistory,
      Comment,
      Attachment,
      User,
    ]),
  ],
  controllers: [
    TasksController,
    CommentsController,
    AttachmentsController,
  ],
  providers: [
    TasksService,
    CommentsService,
    AttachmentsService,
  ],
})
export class TasksModule {}
