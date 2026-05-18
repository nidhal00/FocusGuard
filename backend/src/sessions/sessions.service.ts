import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FocusSession } from './entities/session.entity';
import { User } from '../users/entities/user.entity';
import { CreateSessionDto } from './dto/create-session.dto';
import { UpdateSessionDto } from './dto/update-session.dto';

@Injectable()
export class SessionsService {
  constructor(
    @InjectRepository(FocusSession) private repo: Repository<FocusSession>,
    @InjectRepository(User) private userRepo: Repository<User>,
  ) {}

  async create(userId: string, dto: CreateSessionDto) {
    const session = this.repo.create({ userId, ...dto, status: 'active' });
    return this.repo.save(session);
  }

  async findAllByUser(userId: string) {
    return this.repo.find({
      where: { userId },
      order: { startedAt: 'DESC' },
      relations: ['tasks'],
    });
  }

  async findOne(id: string, userId: string) {
    const session = await this.repo.findOne({
      where: { id, userId },
      relations: ['tasks'],
    });
    if (!session) throw new NotFoundException('Session not found');
    return session;
  }

  async findToday(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.repo
      .createQueryBuilder('s')
      .where('s.userId = :userId', { userId })
      .andWhere('s.startedAt >= :today', { today })
      .getMany();
  }

  async getStats(userId: string) {
    const sessions = await this.repo.find({ where: { userId } });
    const completed = sessions.filter((s) => s.status === 'completed');
    const totalMinutes = completed.reduce(
      (acc, s) => acc + s.durationMinutes,
      0,
    );
    return {
      total: sessions.length,
      completed: completed.length,
      abandoned: sessions.filter((s) => s.status === 'abandoned').length,
      totalFocusMinutes: totalMinutes,
      totalFocusHours: +(totalMinutes / 60).toFixed(1),
    };
  }

  async update(id: string, userId: string, dto: UpdateSessionDto) {
    const session = await this.findOne(id, userId);
    if (dto.status === 'completed' && session.status !== 'completed') {
      session.endedAt = new Date();
      await this.handleGamification(userId);
    } else if (dto.status === 'abandoned') {
      session.endedAt = new Date();
    }
    Object.assign(session, dto);
    return this.repo.save(session);
  }

  private async handleGamification(userId: string) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) return;

    const todayStr = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const badges = user.badges || [];

    if (user.lastSessionDate !== todayStr) {
      // Check if it's the next consecutive day
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      if (user.lastSessionDate === yesterdayStr) {
        user.currentStreak += 1; // Continued streak
      } else {
        user.currentStreak = 1; // Reset streak if missed a day
      }

      user.lastSessionDate = todayStr;
      if (user.currentStreak > user.longestStreak) {
        user.longestStreak = user.currentStreak;
      }
    }

    // Assign Badges
    if (!badges.includes('First_Focus')) badges.push('First_Focus');
    if (user.currentStreak >= 3 && !badges.includes('3_Day_Streak'))
      badges.push('3_Day_Streak');
    if (user.currentStreak >= 7 && !badges.includes('7_Day_Streak'))
      badges.push('7_Day_Streak');

    user.badges = badges;
    await this.userRepo.save(user);
  }

  async remove(id: string, userId: string) {
    const session = await this.findOne(id, userId);
    await this.repo.remove(session);
    return { message: 'Session deleted' };
  }
}
