import { Injectable } from '@nestjs/common';
import { NewsletterSubscriptionStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { SubscribeNewsletterDto, UnsubscribeNewsletterDto } from './dto/newsletter.dto';

@Injectable()
export class NewsletterService {
  constructor(private readonly prisma: PrismaService) {}

  async subscribe(dto: SubscribeNewsletterDto) {
    const email = dto.email.trim().toLowerCase();
    const now = new Date();
    const subscription = await this.prisma.newsletterSubscription.upsert({
      where: { email },
      create: {
        email,
        status: NewsletterSubscriptionStatus.SUBSCRIBED,
        consentedAt: now,
        source: 'web_footer',
      },
      update: {
        status: NewsletterSubscriptionStatus.SUBSCRIBED,
        consentedAt: now,
        unsubscribedAt: null,
        source: 'web_footer',
      },
      select: { email: true, status: true, consentedAt: true },
    });

    return subscription;
  }

  async unsubscribe(dto: UnsubscribeNewsletterDto) {
    const email = dto.email.trim().toLowerCase();
    const updated = await this.prisma.newsletterSubscription.updateMany({
      where: { email, status: NewsletterSubscriptionStatus.SUBSCRIBED },
      data: { status: NewsletterSubscriptionStatus.UNSUBSCRIBED, unsubscribedAt: new Date() },
    });
    return { success: true, updated: updated.count === 1 };
  }
}
