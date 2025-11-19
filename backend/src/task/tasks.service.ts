import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Task } from './task.entity';
import { TaskStatus } from './task-status.enum';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { User } from '../users/users.entity';
import { RoleEnum } from '../common/constants/roles';
import { TaskHistory } from './task-history.entity';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task) private repo: Repository<Task>,
    @InjectRepository(TaskHistory)
    private historyRepo: Repository<TaskHistory>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
     private notifications: NotificationsService,  
  ) {}

  findAll() {
    return this.repo.find({
      relations: ['history', 'comments', 'attachments'],
    });
  }

  async findOne(id: number) {
    const task = await this.repo.findOne({
      where: { id },
      relations: ['history', 'comments', 'attachments'],
    });

    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  /** Create a new task */
  async create(dto: CreateTaskDto, user: User) {
    const assignedTo = dto.assignedTo
      ? await this.userRepo.findOne({ where: { id: dto.assignedTo } })
      : null;

    const task = this.repo.create({
      ...dto,
      createdBy: user,
      assignedTo,
    });

    const saved = await this.repo.save(task);

    await this.addHistory(saved, user, TaskStatus.TO_DO, TaskStatus.TO_DO);

    return saved;
  }

  async update(id: number, dto: UpdateTaskDto, user: User) {
    const task = await this.findOne(id);

    Object.assign(task, dto);
    const saved = await this.repo.save(task);

    return saved;
  }

  /** Workflow transition validation */
  private validateTransition(task: Task, user: User, next: TaskStatus) {
    const current = task.status;

    const isManager = user.role === RoleEnum.MANAGER;
    const isAdmin = user.role === RoleEnum.ADMIN;
    const isAssigned = task.assignedTo?.id === user.id;

    // Manager-only transitions from TO_DO
    if (current === TaskStatus.TO_DO) {
      if (!isManager && !isAdmin)
        throw new ForbiddenException('Only manager can assign or reject tasks');

      if (![TaskStatus.TASK_ASSIGNED, TaskStatus.TASK_REJECTED].includes(next))
        throw new BadRequestException('Invalid transition');

      return;
    }

    // Staff transitions
    if (!isAssigned && !isAdmin)
      throw new ForbiddenException('You are not assigned to this task');

    if (current === TaskStatus.TASK_ASSIGNED && next !== TaskStatus.WORK_IN_PROGRESS)
      throw new BadRequestException('Must move to WORK_IN_PROGRESS');

    if (current === TaskStatus.WORK_IN_PROGRESS && next !== TaskStatus.QA)
      throw new BadRequestException('Must move to QA');

    if (current === TaskStatus.QA && next !== TaskStatus.DONE)
      throw new BadRequestException('Must move to DONE');

    if (next === TaskStatus.TASK_ASSIGNED) {
    this.notifications.createNotification({
        userId: task.assignedTo.id,
        title: 'New Task Assigned',
        message: `You have been assigned task "${task.title}"`,
    });
    }

    if (next === TaskStatus.TASK_REJECTED) {
    this.notifications.createNotification({
        userId: task.createdBy.id,
        title: 'Task Rejected',
        message: `A task you created has been rejected by the manager`,
    });
    }


  }

  /** Update task status */
  async updateStatus(id: number, dto: UpdateStatusDto, user: User) {
    const task = await this.findOne(id);

    this.validateTransition(task, user, dto.status);

    const previous = task.status;
    task.status = dto.status;

    await this.repo.save(task);
    await this.notifications.createNotification({
        userId: task.assignedTo?.id,
        title: `Task Status Updated`,
        message: `Task "${task.title}" moved to ${dto.status}`,
    });


    await this.addHistory(task, user, previous, dto.status, dto.note);

    return task;
  }

  /** Add history log */
  private async addHistory(
    task: Task,
    user: User,
    from: TaskStatus,
    to: TaskStatus,
    note?: string,
  ) {
    const history = this.historyRepo.create({
      task,
      changedBy: user,
      fromStatus: from,
      toStatus: to,
      note,
    });

    await this.historyRepo.save(history);
  }
}
