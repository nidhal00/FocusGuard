import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Workspace } from './entities/workspace.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class WorkspacesService {
  constructor(
    @InjectRepository(Workspace) private workspaceRepo: Repository<Workspace>,
    @InjectRepository(User) private userRepo: Repository<User>,
  ) {}

  async createWorkspace(name: string, ownerId: string) {
    const workspace = this.workspaceRepo.create({ name, ownerId });
    const saved = await this.workspaceRepo.save(workspace);

    // Update owner to be an admin of this workspace
    await this.userRepo.update(ownerId, { workspace: saved, role: 'admin' });
    return saved;
  }

  async joinWorkspace(workspaceId: string, userId: string) {
    const workspace = await this.workspaceRepo.findOne({
      where: { id: workspaceId },
    });
    if (!workspace) throw new NotFoundException('Workspace not found');

    await this.userRepo.update(userId, { workspace, role: 'member' });
    return { success: true, workspace };
  }

  async getTeamMembers(workspaceId: string) {
    return this.userRepo.find({
      where: { workspace: { id: workspaceId } },
      select: ['id', 'name', 'email', 'role', 'plan'],
      relations: ['statistics'],
    });
  }
}
