import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ProductFilterDto } from './product-filter.dto';

describe('ProductFilterDto', () => {
  it('parses explicit false query-string booleans correctly', async () => {
    const filters = plainToInstance(
      ProductFilterDto,
      { isNew: 'false', isFeatured: 'true', inStockOnly: 'false' },
      { enableImplicitConversion: true },
    );

    await expect(validate(filters)).resolves.toHaveLength(0);
    expect(filters).toMatchObject({
      isNew: false,
      isFeatured: true,
      inStockOnly: false,
    });
  });

  it('rejects invalid boolean query values instead of treating them as false', async () => {
    const filters = plainToInstance(
      ProductFilterDto,
      { isNew: 'sometimes' },
      { enableImplicitConversion: true },
    );
    const errors = await validate(filters);

    expect(errors).toHaveLength(1);
    expect(errors[0].property).toBe('isNew');
  });
});
