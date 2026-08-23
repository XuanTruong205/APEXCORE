import { ProductStatus } from '@apexcore/types';
import { ProductsService } from './products.service';

describe('ProductsService', () => {
  it('ranks the complete filtered set by average review score before pagination', async () => {
    const catalogProduct = (id: string, rating?: number) => ({
      id,
      name: id,
      slug: id,
      reviews: rating === undefined ? [] : [{ rating }],
      images: [],
      variants: [],
      brand: null,
      category: null,
    });
    const product = {
      findMany: jest
        .fn()
        .mockResolvedValueOnce([{ id: 'low' }, { id: 'high' }, { id: 'unrated' }])
        .mockResolvedValueOnce([
          catalogProduct('unrated'),
          catalogProduct('low', 3),
          catalogProduct('high', 5),
        ]),
    };
    const review = {
      groupBy: jest.fn().mockResolvedValue([
        { productId: 'low', _avg: { rating: 3 } },
        { productId: 'high', _avg: { rating: 5 } },
      ]),
    };
    const service = new ProductsService({ product, review } as any);

    const result = await service.findAll({ sort: 'rating', page: 1, limit: 20 });

    expect(result.data.map(({ id }) => id)).toEqual(['high', 'low', 'unrated']);
    expect(result.data[2].avgRating).toBe(0);
    expect(product.findMany).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ where: { id: { in: ['high', 'low', 'unrated'] } } }),
    );
  });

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
