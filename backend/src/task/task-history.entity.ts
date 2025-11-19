import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';
import { Task } from './task.entity';
import { User } from '../users/users.entity';
import { TaskStatus } from './task-status.enum';

@Entity('task_history')
export class TaskHistory {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Task)
  task: Task;

  @ManyToOne(() => User, { eager: true })
  changedBy: User;

  @Column({ type: 'enum', enum: TaskStatus })
  fromStatus: TaskStatus;

  @Column({ type: 'enum', enum: TaskStatus })
  toStatus: TaskStatus;

  @Column({ nullable: true })
  note: string;

  @CreateDateColumn()
  changedAt: Date;
}
