import { BadRequestException } from '@nestjs/common';
import { CouponType, ShippingMethod } from '@apexcore/types';
import { PricingService } from './pricing.service';

describe('PricingService', () => {
  const pricing = new PricingService();

  it('quotes standard shipping from server rules and waives it at the threshold', () => {
    expect(
      pricing.quote({
        lines: [{ unitPrice: 250_000, quantity: 2 }],
        shippingMethod: ShippingMethod.STANDARD,
      }),
    ).toEqual({
      subtotal: 500_000,
      discount: 0,
      shippingFee: 0,
      total: 500_000,
      freeShipping: true,
    });
  });

  it('caps a percentage discount using an independently known checkout example', () => {
    expect(
      pricing.quote({
        lines: [{ unitPrice: 1_000_000, quantity: 1 }],
        shippingMethod: ShippingMethod.EXPRESS,
        coupon: {
          type: CouponType.PERCENTAGE,
          value: 20,
          maximumDiscount: 150_000,
        },
      }),
    ).toEqual({
      subtotal: 1_000_000,
      discount: 150_000,
      shippingFee: 60_000,
      total: 910_000,
      freeShipping: false,
    });
  });

  it('lets a free-shipping coupon waive express shipping', () => {
    expect(
      pricing.quote({
        lines: [{ unitPrice: 100_000, quantity: 1 }],
        shippingMethod: ShippingMethod.EXPRESS,
        coupon: { type: CouponType.FREE_SHIPPING, value: 0 },
      }),
    ).toMatchObject({ shippingFee: 0, total: 100_000, freeShipping: true });
  });

  it('rejects fractional or negative money instead of silently rounding it', () => {
    expect(() =>
      pricing.quote({
        lines: [{ unitPrice: 10.5, quantity: 1 }],
        shippingMethod: ShippingMethod.STANDARD,
      }),
    ).toThrow(BadRequestException);
  });
});
