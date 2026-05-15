import { Module } from '@nestjs/common';
import { FocusGateway } from './focus.gateway';

@Module({
  providers: [FocusGateway],
  exports: [FocusGateway],
})
export class EventsModule {}
