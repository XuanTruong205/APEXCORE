import { BadRequestException } from '@nestjs/common';
import { InventoryService } from './inventory.service';

describe('InventoryService reservation lifecycle', () => {
  const prisma = {} as any;
  const inventory = new InventoryService(prisma);

  it('refuses a reservation larger than currently available stock', async () => {
    const tx = {
      inventoryReservation: { findUnique: jest.fn().mockResolvedValue(null) },
      productVariant: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'variant-1',
          sku: 'SKU-1',
          stock: 3,
          reservedStock: 2,
          status: 'ACTIVE',
        }),
      },
    } as any;

    await expect(
      inventory.reserve(tx, 'order-1', [{ variantId: 'variant-1', quantity: 2 }], new Date()),
    ).rejects.toThrow(BadRequestException);
  });

  it('committing a reservation reports the committed quantity exactly once', async () => {
    const tx = {
      inventoryReservation: {
        findMany: jest.fn().mockResolvedValue([
          {
            id: 'reservation-1',
            orderId: 'order-1',
            variantId: 'variant-1',
            quantity: 2,
            status: 'ACTIVE',
            variant: { id: 'variant-1', sku: 'SKU-1', stock: 5, reservedStock: 2 },
          },
        ]),
        update: jest.fn().mockResolvedValue({}),
      },
      productVariant: { update: jest.fn().mockResolvedValue({}) },
      inventoryTransaction: { create: jest.fn().mockResolvedValue({}) },
    } as any;

    await expect(inventory.commit(tx, 'order-1')).resolves.toEqual({ committed: 2 });
  });

  it('a repeated commit is an idempotent no-op', async () => {
    const tx = {
      inventoryReservation: { findMany: jest.fn().mockResolvedValue([]) },
    } as any;

    await expect(inventory.commit(tx, 'order-1')).resolves.toEqual({ committed: 0 });
  });
});
