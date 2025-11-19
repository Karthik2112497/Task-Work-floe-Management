import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

import { User } from '../users/users.entity';
import { TaskHistory } from './task-history.entity';
import { Comment } from './task-comment.entity';
import { Attachment } from './task-attachment.entity';
import { TaskStatus } from './task-status.enum';

@Entity('tasks')
export class Task {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ default: 'normal' })
  priority: 'low' | 'normal' | 'high';

  @Column({
    type: 'enum',
    enum: TaskStatus,
    default: TaskStatus.TO_DO,
  })
  status: TaskStatus;

  @ManyToOne(() => User, { eager: true })
  createdBy: User;

  @ManyToOne(() => User, { eager: true, nullable: true })
  assignedTo: User;

  @OneToMany(() => TaskHistory, (h) => h.task, { cascade: true })
  history: TaskHistory[];

  @OneToMany(() => Comment, (c) => c.task, { cascade: true })
  comments: Comment[];

  @OneToMany(() => Attachment, (a) => a.task, { cascade: true })
  attachments: Attachment[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
