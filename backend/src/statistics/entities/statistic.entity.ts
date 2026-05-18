import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('statistics')
export class Statistic {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (u) => u.statistics, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column()
  userId: string;

  @Column({ type: 'date' })
  date: string;

  @Column({ default: 0 })
  totalFocusMinutes: number;

  @Column({ default: 0 })
  sessionsCount: number;

  @Column({ default: 0 })
  tasksCompleted: number;

  @Column({ default: 0 })
  sitesBlockedCount: number;

  @Column({ type: 'float', default: 0 })
  productivityScore: number;

  @CreateDateColumn()
  createdAt: Date;
}
