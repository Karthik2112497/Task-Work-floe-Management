import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Comment } from './task-comment.entity';
import { Task } from './task.entity';
import { CreateCommentDto } from './dto/create-comment.dto';
import { User } from '../users/users.entity';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment)
    private repo: Repository<Comment>,

    @InjectRepository(Task)
    private taskRepo: Repository<Task>,
  ) {}

  async create(taskId: number, dto: CreateCommentDto, user: User) {
    const task = await this.taskRepo.findOne({ where: { id: taskId } });
    if (!task) throw new NotFoundException('Task not found');

    const comment = this.repo.create({
      task,
      user,
      content: dto.content,
    });

    return this.repo.save(comment);
  }

  findAll(taskId: number) {
    return this.repo.find({
      where: { task: { id: taskId } },
      relations: ['user'],
      order: { createdAt: 'ASC' },
    });
  }
}
