import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  UseGuards,
  Param,
} from '@nestjs/common';
import { WorkspacesService } from './workspaces.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PlanGuard } from '../auth/plan.guard';
import { ProOnly } from '../auth/pro-only.decorator';

@UseGuards(JwtAuthGuard)
@Controller('workspaces')
export class WorkspacesController {
  constructor(private readonly workspacesService: WorkspacesService) {}

  @Post()
  @UseGuards(PlanGuard)
  @ProOnly()
  createWorkspace(@Body('name') name: string, @Req() req) {
    // Only Pro users can create a workspace (B2B feature)
    return this.workspacesService.createWorkspace(name, req.user.id);
  }

  @Post('join/:id')
  joinWorkspace(@Param('id') id: string, @Req() req) {
    // Anyone can join if they have the ID
    return this.workspacesService.joinWorkspace(id, req.user.id);
  }

  @Get(':id/members')
  getTeamMembers(@Param('id') id: string) {
    return this.workspacesService.getTeamMembers(id);
  }
}
