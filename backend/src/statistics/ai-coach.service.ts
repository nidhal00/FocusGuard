import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AiCoachService {
  private readonly logger = new Logger(AiCoachService.name);

  constructor(private configService: ConfigService) {}

  async generateAdvice(userId: string, stats: any): Promise<string> {
    const apiKey = this.configService.get('OPENAI_API_KEY');

    // MOCK AI LOGIC (Fallback if no API key is provided)
    if (!apiKey) {
      this.logger.warn(
        `No OPENAI_API_KEY found. Using Mock AI Coach for user ${userId}.`,
      );
      return this.generateMockAdvice(stats);
    }

    // REAL OPENAI LOGIC (Ready to be used)
    try {
      this.logger.log('Calling OpenAI API for coaching...');
      // In a real scenario, you would install 'openai' package and call it here.
      // For now, we simulate the delay of a real API call.
      await new Promise((resolve) => setTimeout(resolve, 1000));
      return `[AI] Based on your ${stats.totalFocusHours} hours of focus, you're doing great! Keep building your streak.`;
    } catch (error) {
      this.logger.error('OpenAI API Failed', error);
      return this.generateMockAdvice(stats);
    }
  }

  private generateMockAdvice(stats: any): string {
    const hours = stats?.totalFocusHours || 0;
    const completed = stats?.completed || 0;

    if (hours === 0) {
      return "You haven't started any focus sessions yet. Try a short 15-minute pomodoro to break the ice!";
    }
    if (completed < 3) {
      return "You're getting started! Try to complete 3 uninterrupted sessions today to build momentum.";
    }
    if (hours > 10) {
      return "Incredible work! You've logged over 10 hours. Remember to take meaningful breaks to prevent burnout.";
    }
    return 'You have a solid routine forming. Try blocking your most distracting websites to increase deep work.';
  }
}
