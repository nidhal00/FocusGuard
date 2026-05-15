import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn, OneToMany,
} from 'typeorm';
import { FocusSession } from '../../sessions/entities/session.entity';
import { Task } from '../../tasks/entities/task.entity';
import { BlockedSite } from '../../blocked-sites/entities/blocked-site.entity';
import { Statistic } from '../../statistics/entities/statistic.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column({ default: 'free' })
  plan: 'free' | 'pro';

  @Column({ nullable: true })
  stripeCustomerId: string;

  @Column()
  passwordHash: string;

  @Column()
  name: string;


  @Column({ default: false })
  isVerified: boolean;

  @OneToMany(() => FocusSession, (s) => s.user)
  sessions: FocusSession[];

  @OneToMany(() => Task, (t) => t.user)
  tasks: Task[];

  @OneToMany(() => BlockedSite, (b) => b.user)
  blockedSites: BlockedSite[];

  @OneToMany(() => Statistic, (s) => s.user)
  statistics: Statistic[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
