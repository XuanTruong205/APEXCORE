import { NewsletterService } from './newsletter.service';

describe('NewsletterService', () => {
  const newsletterSubscription = { upsert: jest.fn(), updateMany: jest.fn() };
  const service = new NewsletterService({ newsletterSubscription } as never);

  beforeEach(() => jest.resetAllMocks());

  it('normalizes email and records explicit consent', async () => {
    newsletterSubscription.upsert.mockResolvedValue({
      email: 'athlete@example.com',
      status: 'SUBSCRIBED',
    });

    await service.subscribe({ email: ' Athlete@Example.com ', consent: true });

    expect(newsletterSubscription.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { email: 'athlete@example.com' },
        create: expect.objectContaining({ email: 'athlete@example.com', consentedAt: expect.any(Date) }),
      }),
    );
  });
});
