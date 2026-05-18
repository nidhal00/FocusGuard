import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BlockedSite } from './entities/blocked-site.entity';
import { CreateBlockedSiteDto } from './dto/create-blocked-site.dto';

const PRESETS = {
  social: [
    'facebook.com',
    'instagram.com',
    'twitter.com',
    'tiktok.com',
    'snapchat.com',
  ],
  entertainment: ['youtube.com', 'netflix.com', 'twitch.tv', 'reddit.com'],
  news: ['bbc.com', 'cnn.com', 'lemonde.fr', 'huffpost.com'],
};

@Injectable()
export class BlockedSitesService {
  constructor(
    @InjectRepository(BlockedSite) private repo: Repository<BlockedSite>,
  ) {}

  async create(userId: string, dto: CreateBlockedSiteDto) {
    const site = this.repo.create({ userId, ...dto });
    return this.repo.save(site);
  }

  async bulkCreate(userId: string, sites: CreateBlockedSiteDto[]) {
    const entities = sites.map((s) => this.repo.create({ userId, ...s }));
    return this.repo.save(entities);
  }

  async findAllByUser(userId: string) {
    return this.repo.find({ where: { userId }, order: { createdAt: 'DESC' } });
  }

  async findOne(id: string, userId: string) {
    const site = await this.repo.findOne({ where: { id, userId } });
    if (!site) throw new NotFoundException('Blocked site not found');
    return site;
  }

  async toggle(id: string, userId: string) {
    const site = await this.findOne(id, userId);
    site.isActive = !site.isActive;
    return this.repo.save(site);
  }

  async remove(id: string, userId: string) {
    const site = await this.findOne(id, userId);
    await this.repo.remove(site);
    return { message: 'Site removed from blocklist' };
  }

  getPresets() {
    return PRESETS;
  }
}
