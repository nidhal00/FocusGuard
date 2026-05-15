import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { StatisticsService } from './statistics.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('stats')
export class StatisticsController {
  constructor(private statsService: StatisticsService) {}

  @Get('daily')
  getDaily(@Request() req) {
    return this.statsService.getDaily(req.user.id);
  }

  @Get('weekly')
  getWeekly(@Request() req) {
    return this.statsService.getWeekly(req.user.id);
  }

  @Get('monthly')
  getMonthly(@Request() req) {
    return this.statsService.getMonthly(req.user.id);
  }

  @Get('heatmap')
  getHeatmap(@Request() req) {
    return this.statsService.getHeatmap(req.user.id);
  }

  @Get('productivity-score')
  getScore(@Request() req) {
    return this.statsService.getProductivityScore(req.user.id);
  }
}
