import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';
import { Notification } from './notification.entity';
import { User } from '../users/users.entity';
import { CreateNotificationDto } from './dto/create-notification.dto';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private repo: Repository<Notification>,

    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async createNotification(dto: CreateNotificationDto) {
    const user = await this.userRepo.findOne({ where: { id: dto.userId } });
    if (!user) throw new NotFoundException('User not found');

    const notification = this.repo.create({
      user,
      title: dto.title,
      message: dto.message,
    });

    return this.repo.save(notification);
  }

  async findAll(user: User) {
    return this.repo.find({
      where: { user },
      order: { createdAt: 'DESC' },
    });
  }

  async markAsRead(id: number, user: User) {
    const notification = await this.repo.findOne({
      where: { id, user },
    });

    if (!notification) throw new NotFoundException('Notification not found');

    notification.isRead = true;
    return this.repo.save(notification);
  }

  async markAllAsRead(user: User) {
    await this.repo.update({ user }, { isRead: true });
    return { message: 'All notifications marked as read' };
  }
}
