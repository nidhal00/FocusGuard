import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('blocked_sites')
export class BlockedSite {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (u) => u.blockedSites, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column()
  userId: string;

  @Column()
  domain: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: 'custom' })
  category: string; // social | entertainment | news | custom

  @CreateDateColumn()
  createdAt: Date;
}
