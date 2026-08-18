import { BadRequestException } from '@nestjs/common';
import { ReturnStatus, OrderStatus } from '@apexcore/types';
import { ReturnsService } from './returns.service';

describe('ReturnsService lifecycle', () => {
  const returnRequest = {
    findUnique: jest.fn(),
    update: jest.fn(),
  };
  const returnItem = { updateMany: jest.fn() };
  const order = { update: jest.fn() };
  const payment = { update: jest.fn() };
  const notification = { create: jest.fn() };
  const auditLog = { create: jest.fn() };
  const outboxEvent = { create: jest.fn() };
  const orderStatusHistory = { create: jest.fn() };
  const tx = {
    returnRequest,
    returnItem,
    order,
    payment,
    notification,
    auditLog,
    outboxEvent,
    orderStatusHistory,
  };
  const prisma = {
    $transaction: jest.fn((work: (client: typeof tx) => unknown) => work(tx)),
  };
  const inventory = { restock: jest.fn() };
  const service = new ReturnsService(prisma as never, inventory as never);

  beforeEach(() => {
    jest.resetAllMocks();
    prisma.$transaction.mockImplementation((work: (client: typeof tx) => unknown) => work(tx));
  });

  it('rejects a refund before the returned goods have been received', async () => {
    returnRequest.findUnique.mockResolvedValue({
      id: 'return-1',
      status: ReturnStatus.APPROVED,
      order: { id: 'order-1', userId: 'customer-1', payment: { id: 'payment-1' } },
      items: [],
    });

    await expect(
      service.updateStatus('return-1', {
        status: ReturnStatus.REFUNDED,
        refundReference: 'MANUAL-1',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(payment.update).not.toHaveBeenCalled();
  });

  it('restocks only inspected sellable items once when a return is received', async () => {
    returnRequest.findUnique.mockResolvedValue({
      id: 'return-1',
      status: ReturnStatus.APPROVED,
      restockedAt: null,
      orderStatusBeforeRequest: OrderStatus.DELIVERED,
      order: {
        id: 'order-1',
        orderNumber: 'APEX-1',
        status: OrderStatus.RETURN_REQUESTED,
        userId: 'customer-1',
        payment: { id: 'payment-1', status: 'PAID' },
      },
      items: [
        {
          id: 'return-item-1',
          orderItem: { variantId: 'variant-sellable' },
          quantity: 2,
          restockable: false,
        },
        {
          id: 'return-item-2',
          orderItem: { variantId: 'variant-damaged' },
          quantity: 1,
          restockable: false,
        },
      ],
    });
    returnRequest.update.mockResolvedValue({ id: 'return-1', status: ReturnStatus.RECEIVED });

    await service.updateStatus('return-1', {
      status: ReturnStatus.RECEIVED,
      items: [
        { returnItemId: 'return-item-1', restockable: true },
        { returnItemId: 'return-item-2', restockable: false },
      ],
    });

    expect(inventory.restock).toHaveBeenCalledWith(tx, 'return-1', [
      { variantId: 'variant-sellable', quantity: 2 },
    ]);
    expect(returnRequest.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ restockedAt: expect.any(Date) }),
      }),
    );
  });
});
