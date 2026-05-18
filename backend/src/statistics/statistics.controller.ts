import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { StatisticsService } from './statistics.service';
import { AiCoachService } from './ai-coach.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PlanGuard } from '../auth/plan.guard';
import { ProOnly } from '../auth/pro-only.decorator';

@UseGuards(JwtAuthGuard)
@Controller('stats')
export class StatisticsController {
  constructor(
    private statsService: StatisticsService,
    private aiCoachService: AiCoachService,
  ) {}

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
  @UseGuards(PlanGuard)
  @ProOnly()
  getHeatmap(@Request() req) {
    return this.statsService.getHeatmap(req.user.id);
  }

  @Get('productivity-score')
  @UseGuards(PlanGuard)
  @ProOnly()
  getScore(@Request() req) {
    return this.statsService.getProductivityScore(req.user.id);
  }

  @Get('ai-coach')
  @UseGuards(PlanGuard)
  @ProOnly() // This is a premium B2B feature
  async getAiCoachAdvice(@Request() req) {
    // We need some stats to feed the AI
    const dailyStats = await this.statsService.getDaily(req.user.id);
    const advice = await this.aiCoachService.generateAdvice(
      req.user.id,
      dailyStats,
    );
    return { advice };
  }
}
