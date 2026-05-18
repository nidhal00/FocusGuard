import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import Stripe from 'stripe';

@Injectable()
export class SubscriptionsService {
  private stripe: any;

  private readonly logger = new Logger(SubscriptionsService.name);

  constructor(
    private config: ConfigService,
    @InjectRepository(User) private userRepo: Repository<User>,
  ) {
    this.stripe = new Stripe(
      this.config.get('STRIPE_SECRET_KEY', 'sk_test_mock'),
      {
        apiVersion: '2023-10-16' as any,
      },
    );
  }

  async createCheckoutSession(userId: string, userEmail: string) {
    // If we are using a mock or missing Stripe key, simulate the checkout process for local testing
    const stripeKey = this.config.get('STRIPE_SECRET_KEY', 'sk_test_mock');
    if (stripeKey === 'sk_test_mock') {
      this.logger.log(`Mock Stripe checkout for user ${userId}`);
      await this.userRepo.update(userId, { plan: 'pro' });
      return { url: `http://localhost:4200/dashboard/profile?success=true` };
    }

    const session = await this.stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'FocusGuard Pro Plan',
              description:
                'Unlimited sessions, site blocking, and advanced analytics',
            },
            unit_amount: 799, // $7.99
            recurring: { interval: 'month' },
          },
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `http://localhost:4200/dashboard/profile?success=true`,
      cancel_url: `http://localhost:4200/dashboard/profile?canceled=true`,
      customer_email: userEmail,
      client_reference_id: userId,
    });

    return { url: session.url };
  }

  async handleWebhook(signature: string, rawBody: any) {
    const webhookSecret = this.config.get(
      'STRIPE_WEBHOOK_SECRET',
      'whsec_test_mock',
    );
    let event: any;

    try {
      event = this.stripe.webhooks.constructEvent(
        rawBody,
        signature,
        webhookSecret,
      );
    } catch (err) {
      this.logger.error(
        `Webhook signature verification failed: ${err.message}`,
      );
      throw new BadRequestException(`Webhook Error: ${err.message}`);
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as any;
      const userId = session.client_reference_id;
      const customerId = session.customer as string;

      if (userId) {
        await this.userRepo.update(userId, {
          plan: 'pro',
          stripeCustomerId: customerId,
        });
        this.logger.log(`User ${userId} upgraded to PRO via Stripe.`);
      }
    }

    return { received: true };
  }
}
