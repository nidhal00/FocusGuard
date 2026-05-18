import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { BlockedSitesService } from './blocked-sites.service';
import { CreateBlockedSiteDto } from './dto/create-blocked-site.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('blocked-sites')
export class BlockedSitesController {
  constructor(private service: BlockedSitesService) {}

  @Post()
  create(@Request() req, @Body() dto: CreateBlockedSiteDto) {
    return this.service.create(req.user.id, dto);
  }

  @Post('bulk')
  bulkCreate(@Request() req, @Body() body: { sites: CreateBlockedSiteDto[] }) {
    return this.service.bulkCreate(req.user.id, body.sites);
  }

  @Get()
  findAll(@Request() req) {
    return this.service.findAllByUser(req.user.id);
  }

  @Get('presets')
  getPresets() {
    return this.service.getPresets();
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req) {
    return this.service.findOne(id, req.user.id);
  }

  @Patch(':id/toggle')
  toggle(@Param('id') id: string, @Request() req) {
    return this.service.toggle(id, req.user.id);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    return this.service.remove(id, req.user.id);
  }
}
