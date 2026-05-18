import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Task } from '../../tasks/entities/task.entity';

@Entity('focus_sessions')
export class FocusSession {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (u) => u.sessions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column()
  userId: string;

  @Column({ default: 25 })
  durationMinutes: number;

  @Column({ default: 0 })
  completedPomodoros: number;

  @Column({ default: 'active' })
  status: string; // active | completed | abandoned

  @Column({ nullable: true })
  note: string;

  @OneToMany(() => Task, (t) => t.session)
  tasks: Task[];

  @CreateDateColumn()
  startedAt: Date;

  @Column({ nullable: true })
  endedAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
