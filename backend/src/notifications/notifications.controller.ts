import {
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';

import { NotificationsService } from './notifications.service';

import { JwtGuard } from '../auth/guards/jwt.guard';

@Controller('notifications')
@UseGuards(JwtGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  getAll(@Req() req) {
    return this.notificationsService.findAll(req.user);
  }

  @Patch(':id/read')
  readOne(@Param('id') id: number, @Req() req) {
    return this.notificationsService.markAsRead(id, req.user);
  }

  @Patch('read-all')
  readAll(@Req() req) {
    return this.notificationsService.markAllAsRead(req.user);
  }
}
