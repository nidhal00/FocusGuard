import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './entities/task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  constructor(@InjectRepository(Task) private repo: Repository<Task>) {}

  async create(userId: string, dto: CreateTaskDto) {
    const task = this.repo.create({ userId, ...dto });
    return this.repo.save(task);
  }

  async findAllByUser(userId: string) {
    return this.repo.find({ where: { userId }, order: { createdAt: 'DESC' } });
  }

  async findOne(id: string, userId: string) {
    const task = await this.repo.findOne({ where: { id, userId } });
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  async findBySession(sessionId: string, userId: string) {
    return this.repo.find({ where: { sessionId, userId } });
  }

  async update(id: string, userId: string, dto: UpdateTaskDto) {
    const task = await this.findOne(id, userId);
    Object.assign(task, dto);
    return this.repo.save(task);
  }

  async markComplete(id: string, userId: string) {
    const task = await this.findOne(id, userId);
    task.isCompleted = true;
    return this.repo.save(task);
  }

  async remove(id: string, userId: string) {
    const task = await this.findOne(id, userId);
    await this.repo.remove(task);
    return { message: 'Task deleted' };
  }
}
