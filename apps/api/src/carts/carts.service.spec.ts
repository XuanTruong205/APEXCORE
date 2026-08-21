import { ProductStatus } from '@prisma/client';
import { CartsService } from './carts.service';

describe('CartsService', () => {
  it('removes unavailable lines before returning a cart for checkout', async () => {
    const activeItem = {
      id: 'active-item',
      quantity: 1,
      variant: {
        status: ProductStatus.ACTIVE,
        stock: 5,
        reservedStock: 0,
        priceOverride: null,
        product: {
          status: ProductStatus.ACTIVE,
          salePrice: null,
          basePrice: 250_000,
        },
      },
    };
    const archivedItem = {
      id: 'archived-item',
      quantity: 1,
      variant: {
        status: ProductStatus.ARCHIVED,
        stock: 5,
        reservedStock: 0,
        priceOverride: null,
        product: {
          status: ProductStatus.ARCHIVED,
          salePrice: null,
          basePrice: 500_000,
        },
      },
    };
    const prisma = {
      cart: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'cart-1',
          userId: 'user-1',
          items: [activeItem, archivedItem],
        }),
      },
      cartItem: {
        deleteMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
    };
    const service = new CartsService(prisma as any);

    const cart = await service.getCart('user-1');

    expect(prisma.cartItem.deleteMany).toHaveBeenCalledWith({
      where: { id: { in: ['archived-item'] } },
    });
    expect(cart.items).toEqual([activeItem]);
    expect(cart.subtotal).toBe(250_000);
    expect(cart.itemCount).toBe(1);
  });
});
