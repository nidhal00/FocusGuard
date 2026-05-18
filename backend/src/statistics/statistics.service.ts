import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Statistic } from './entities/statistic.entity';

@Injectable()
export class StatisticsService {
  constructor(
    @InjectRepository(Statistic) private repo: Repository<Statistic>,
  ) {}

  async getDaily(userId: string) {
    const today = new Date().toISOString().split('T')[0];
    return (
      this.repo.findOne({ where: { userId, date: today } }) ?? {
        date: today,
        totalFocusMinutes: 0,
        sessionsCount: 0,
        tasksCompleted: 0,
        productivityScore: 0,
      }
    );
  }

  async getWeekly(userId: string) {
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    });
    return this.repo
      .createQueryBuilder('s')
      .where('s.userId = :userId', { userId })
      .andWhere('s.date IN (:...days)', { days })
      .orderBy('s.date', 'ASC')
      .getMany();
  }

  async getMonthly(userId: string) {
    const start = new Date();
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    return this.repo
      .createQueryBuilder('s')
      .where('s.userId = :userId', { userId })
      .andWhere('s.date >= :start', {
        start: start.toISOString().split('T')[0],
      })
      .orderBy('s.date', 'ASC')
      .getMany();
  }

  async getHeatmap(userId: string) {
    return this.repo
      .createQueryBuilder('s')
      .select(['s.date', 's.totalFocusMinutes', 's.productivityScore'])
      .where('s.userId = :userId', { userId })
      .orderBy('s.date', 'ASC')
      .getMany();
  }

  async getProductivityScore(userId: string) {
    const weekly = await this.getWeekly(userId);
    const avg = weekly.length
      ? weekly.reduce((a, s) => a + s.productivityScore, 0) / weekly.length
      : 0;
    return {
      score: +avg.toFixed(1),
      label: avg >= 80 ? '🔥 Elite' : avg >= 60 ? '⭐ Good' : '📈 Building',
    };
  }

  async upsertToday(userId: string, data: Partial<Statistic>) {
    const today = new Date().toISOString().split('T')[0];
    let stat = await this.repo.findOne({ where: { userId, date: today } });
    if (!stat) stat = this.repo.create({ userId, date: today });
    Object.assign(stat, data);
    return this.repo.save(stat);
  }
}
