import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BlockedSitesService } from './blocked-sites.service';
import { BlockedSitesController } from './blocked-sites.controller';
import { BlockedSite } from './entities/blocked-site.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BlockedSite])],
  controllers: [BlockedSitesController],
  providers: [BlockedSitesService],
  exports: [BlockedSitesService],
})
export class BlockedSitesModule {}
