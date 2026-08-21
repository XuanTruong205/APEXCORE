import { ProductStatus } from '@apexcore/types';
import { ProductsService } from './products.service';

describe('ProductsService', () => {
  describe('update product availability', () => {
    it('activates sellable draft variants when a product is published', async () => {
      const product = {
        findUnique: jest.fn().mockResolvedValue({
          id: 'product-1',
          status: ProductStatus.DRAFT,
        }),
      };
      const productVariant = {
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      };
      const tx = {
        productVariant,
        product: {
          update: jest.fn().mockResolvedValue({
            id: 'product-1',
            status: ProductStatus.ACTIVE,
          }),
        },
      };
      const prisma = {
        product,
        $transaction: jest.fn(async (callback: (client: typeof tx) => unknown) => callback(tx)),
      };
      const service = new ProductsService(prisma as any);

      await service.update('product-1', { status: ProductStatus.ACTIVE });

      expect(productVariant.updateMany).toHaveBeenNthCalledWith(1, {
        where: {
          productId: 'product-1',
          stock: { gt: 0 },
          status: { not: ProductStatus.ARCHIVED },
        },
        data: { status: ProductStatus.ACTIVE },
      });
      expect(productVariant.updateMany).toHaveBeenNthCalledWith(2, {
        where: {
          productId: 'product-1',
          stock: { lte: 0 },
          status: { not: ProductStatus.ARCHIVED },
        },
        data: { status: ProductStatus.OUT_OF_STOCK },
      });
    });
  });
});
