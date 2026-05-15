import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FocusSession } from './entities/session.entity';
import { CreateSessionDto } from './dto/create-session.dto';
import { UpdateSessionDto } from './dto/update-session.dto';

@Injectable()
export class SessionsService {
  constructor(@InjectRepository(FocusSession) private repo: Repository<FocusSession>) {}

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
    const session = await this.repo.findOne({ where: { id, userId }, relations: ['tasks'] });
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
    const totalMinutes = completed.reduce((acc, s) => acc + s.durationMinutes, 0);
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
    if (dto.status === 'completed' || dto.status === 'abandoned') {
      session.endedAt = new Date();
    }
    Object.assign(session, dto);
    return this.repo.save(session);
  }

  async remove(id: string, userId: string) {
    const session = await this.findOne(id, userId);
    await this.repo.remove(session);
    return { message: 'Session deleted' };
  }
}
