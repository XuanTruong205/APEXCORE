import { ConfigService } from '@nestjs/config';
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { PaymentMethod } from '@apexcore/types';
import { PaymentsService } from './payments.service';

describe('PaymentsService security', () => {
  const config = {
    getOrThrow: jest.fn((key: string) => {
      if (key === 'PAYMENT_WEBHOOK_SECRET') return 'test-webhook-secret-with-32-characters';
      throw new Error(`Missing ${key}`);
    }),
    get: jest.fn(),
  } as unknown as ConfigService;

  it('does not let one customer create a payment intent for another customer order', async () => {
    const prisma = {
      order: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'order-1',
          userId: 'owner-1',
          paymentMethod: PaymentMethod.VNPAY,
          payment: { status: 'PENDING' },
        }),
      },
    } as any;
    const payments = new PaymentsService(prisma, config);

    await expect(
      payments.createPaymentUrl('attacker-1', 'order-1', PaymentMethod.VNPAY),
    ).rejects.toThrow(ForbiddenException);
  });

  it('rejects a forged public webhook before changing payment state', async () => {
    const prisma = { payment: { findUnique: jest.fn() } } as any;
    const payments = new PaymentsService(prisma, config);

    await expect(
      payments.processWebhook({
        gatewayEventId: 'event-1',
        transactionId: 'txn-1',
        orderId: 'order-1',
        amount: 100_000,
        status: 'SUCCESS',
        signature: 'forged',
      }),
    ).rejects.toThrow(UnauthorizedException);
    expect(prisma.payment.findUnique).not.toHaveBeenCalled();
  });
});
