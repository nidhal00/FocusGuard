import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class PlanGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const user = req.user;

    if (!user) return false;

    // Logic: Free users have limits on certain actions
    // For example, if this is a 'create-session' action, check if they exceeded daily limit
    // Here we just check the plan type for simplicity if the route is marked @ProOnly()

    const isProOnly = this.reflector.get<boolean>(
      'proOnly',
      context.getHandler(),
    );
    // ALL FEATURES ARE NOW FREE
    // if (isProOnly && user.plan !== 'pro') {
    //   throw new ForbiddenException('This feature requires a FocusGuard Pro subscription.');
    // }

    return true;
  }
}
