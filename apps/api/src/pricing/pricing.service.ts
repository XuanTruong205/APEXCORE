import { BadRequestException, Injectable } from '@nestjs/common';
import { CouponType, ShippingMethod } from '@apexcore/types';

export interface PriceLine {
  unitPrice: number;
  quantity: number;
}

export interface PricingCoupon {
  type: CouponType;
  value: number;
  maximumDiscount?: number | null;
}

export interface QuoteInput {
  lines: PriceLine[];
  shippingMethod: ShippingMethod;
  coupon?: PricingCoupon | null;
}

export interface PriceQuote {
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  freeShipping: boolean;
}

@Injectable()
export class PricingService {
  static readonly STANDARD_SHIPPING_FEE = 30_000;
  static readonly EXPRESS_SHIPPING_FEE = 60_000;
  static readonly FREE_STANDARD_SHIPPING_THRESHOLD = 500_000;

  quote(input: QuoteInput): PriceQuote {
    if (input.lines.length === 0) {
      throw new BadRequestException('Cannot quote an empty order');
    }

    const subtotal = input.lines.reduce((sum, line) => {
      this.assertMoney(line.unitPrice, 'unit price');
      if (!Number.isSafeInteger(line.quantity) || line.quantity < 1) {
        throw new BadRequestException('Item quantity must be a positive integer');
      }
      return sum + line.unitPrice * line.quantity;
    }, 0);

    if (!Number.isSafeInteger(subtotal)) {
      throw new BadRequestException('Order subtotal is outside the supported money range');
    }

    let discount = 0;
    let couponFreeShipping = false;
    const coupon = input.coupon;

    if (coupon) {
      this.assertMoney(coupon.value, 'coupon value');
      if (coupon.maximumDiscount != null) {
        this.assertMoney(coupon.maximumDiscount, 'maximum discount');
      }

      if (coupon.type === CouponType.PERCENTAGE) {
        if (coupon.value > 100) {
          throw new BadRequestException('Percentage coupon cannot exceed 100%');
        }
        discount = Math.floor((subtotal * coupon.value) / 100);
        if (coupon.maximumDiscount != null) {
          discount = Math.min(discount, coupon.maximumDiscount);
        }
      } else if (coupon.type === CouponType.FIXED_AMOUNT) {
        discount = Math.min(coupon.value, subtotal);
      } else if (coupon.type === CouponType.FREE_SHIPPING) {
        couponFreeShipping = true;
      }
    }

    const thresholdFreeShipping =
      input.shippingMethod === ShippingMethod.STANDARD &&
      subtotal >= PricingService.FREE_STANDARD_SHIPPING_THRESHOLD;
    const freeShipping = couponFreeShipping || thresholdFreeShipping;
    const shippingFee = freeShipping
      ? 0
      : input.shippingMethod === ShippingMethod.EXPRESS
        ? PricingService.EXPRESS_SHIPPING_FEE
        : PricingService.STANDARD_SHIPPING_FEE;
    const total = Math.max(0, subtotal - discount + shippingFee);

    return { subtotal, discount, shippingFee, total, freeShipping };
  }

  private assertMoney(value: number, label: string): void {
    if (!Number.isSafeInteger(value) || value < 0) {
      throw new BadRequestException(`${label} must be a non-negative integer amount`);
    }
  }
}
