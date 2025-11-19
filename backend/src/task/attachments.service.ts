import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';
import { Attachment } from './task-attachment.entity';
import { Task } from './task.entity';

@Injectable()
export class AttachmentsService {
  constructor(
    @InjectRepository(Attachment)
    private repo: Repository<Attachment>,

    @InjectRepository(Task)
    private taskRepo: Repository<Task>,
  ) {}

  async addAttachment(taskId: number, file: Express.Multer.File) {
    const task = await this.taskRepo.findOne({ where: { id: taskId } });
    if (!task) throw new NotFoundException('Task not found');

    const attachment = this.repo.create({
      task,
      fileUrl: `/uploads/${file.filename}`,
      originalName: file.originalname,
    });

    return this.repo.save(attachment);
  }

  async findAll(taskId: number) {
    return this.repo.find({
      where: { task: { id: taskId } },
    });
  }
}
