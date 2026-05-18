import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
} from 'typeorm';
import { FocusSession } from '../../sessions/entities/session.entity';
import { Task } from '../../tasks/entities/task.entity';
import { BlockedSite } from '../../blocked-sites/entities/blocked-site.entity';
import { Statistic } from '../../statistics/entities/statistic.entity';
import { Workspace } from '../../workspaces/entities/workspace.entity';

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

  @Column({ default: 'member' })
  role: 'admin' | 'member';

  // Gamification Fields
  @Column({ default: 0 })
  currentStreak: number;

  @Column({ default: 0 })
  longestStreak: number;

  @Column({ nullable: true })
  lastSessionDate: string; // YYYY-MM-DD to track daily streaks

  @Column({ type: 'simple-json', nullable: true })
  badges: string[]; // e.g., ["First_Focus", "Deep_Worker_10h"]

  @ManyToOne(() => Workspace, (workspace) => workspace.members, {
    nullable: true,
  })
  workspace: Workspace;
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
