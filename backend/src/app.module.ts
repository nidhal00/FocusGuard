import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { SessionsModule } from './sessions/sessions.module';
import { TasksModule } from './tasks/tasks.module';
import { BlockedSitesModule } from './blocked-sites/blocked-sites.module';
import { StatisticsModule } from './statistics/statistics.module';
import { User } from './users/entities/user.entity';
import { FocusSession } from './sessions/entities/session.entity';
import { Task } from './tasks/entities/task.entity';
import { BlockedSite } from './blocked-sites/entities/blocked-site.entity';
import { Statistic } from './statistics/entities/statistic.entity';
import { EventsModule } from './events/events.module';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { Workspace } from './workspaces/entities/workspace.entity';
import { WorkspacesModule } from './workspaces/workspaces.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => {
        const isProd = process.env.NODE_ENV === 'production';
        return {
          type: isProd ? 'postgres' : 'sqlite',
          url: isProd ? config.get('DATABASE_URL') : undefined,
          database: isProd ? undefined : 'focusguard.sqlite',
          entities: [
            User,
            FocusSession,
            Task,
            BlockedSite,
            Statistic,
            Workspace,
          ],
          synchronize: !isProd, // NEVER sync in prod, use migrations
          logging: false,
        };
      },
      inject: [ConfigService],
    }),
    AuthModule,
    UsersModule,
    SessionsModule,
    TasksModule,
    BlockedSitesModule,
    StatisticsModule,
    EventsModule,
    SubscriptionsModule,
    WorkspacesModule,
  ],
})
export class AppModule {}
