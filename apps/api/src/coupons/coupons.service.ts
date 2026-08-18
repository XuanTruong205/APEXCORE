import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  Optional,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ValidateCouponDto, CreateCouponDto } from './dto/coupon.dto';
import { CouponType, CouponValidationResult, ShippingMethod } from '@apexcore/types';
import { Prisma } from '@prisma/client';
import { PricingService } from '../pricing/pricing.service';

type CouponClient = Pick<Prisma.TransactionClient, 'coupon' | 'couponUsage'>;

@Injectable()
export class CouponsService {
  private readonly pricing: PricingService;

  constructor(
    private readonly prisma: PrismaService,
    @Optional() pricing?: PricingService,
  ) {
    this.pricing = pricing ?? new PricingService();
  }

  async validateCoupon(
    userId: string,
    dto: ValidateCouponDto,
  ): Promise<CouponValidationResult> {
    const coupon = await this.resolveForCheckout(
      userId,
      dto.code,
      dto.orderSubtotal,
      this.prisma,
    );

    const quote = this.pricing.quote({
      lines: [{ unitPrice: dto.orderSubtotal, quantity: 1 }],
      shippingMethod: ShippingMethod.STANDARD,
      coupon: {
        type: coupon.type as CouponType,
        value: coupon.value,
        maximumDiscount: coupon.maximumDiscount,
      },
    });

    return {
      valid: true,
      code: coupon.code,
      type: coupon.type as CouponType,
      discountAmount: quote.discount,
      freeShipping: quote.freeShipping && coupon.type === CouponType.FREE_SHIPPING,
      message: `Coupon '${coupon.code}' applied successfully!`,
    };
  }

  async resolveForCheckout(
    userId: string,
    code: string,
    orderSubtotal: number,
    client: CouponClient,
  ) {
    if (!Number.isSafeInteger(orderSubtotal) || orderSubtotal < 0) {
      throw new BadRequestException('Order subtotal must be a non-negative integer amount');
    }

    const coupon = await client.coupon.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!coupon || !coupon.active) {
      throw new NotFoundException(`Coupon '${code}' is invalid or expired`);
    }

    const now = new Date();
    if (now < coupon.startAt) {
      throw new BadRequestException('This promotion has not started yet');
    }

    if (now > coupon.expiredAt) {
      throw new BadRequestException('This coupon has expired');
    }

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      throw new BadRequestException('Coupon usage limit has been reached');
    }

    if (coupon.minimumOrder && orderSubtotal < coupon.minimumOrder) {
      throw new BadRequestException(
        `Minimum order value of ${coupon.minimumOrder.toLocaleString('vi-VN')}đ required for this coupon`,
      );
    }

    // Check user usage limit
    const userUsages = await client.couponUsage.count({
      where: {
        couponId: coupon.id,
        userId,
      },
    });

    if (userUsages >= coupon.usagePerUser) {
      throw new BadRequestException('You have reached the usage limit for this coupon');
    }

    return coupon;
  }

  async consume(
    tx: Prisma.TransactionClient,
    couponId: string,
    userId: string,
    orderId: string,
    discountAmount: number,
  ): Promise<void> {
    await tx.coupon.update({
      where: { id: couponId },
      data: { usedCount: { increment: 1 } },
    });
    await tx.couponUsage.create({
      data: { couponId, userId, orderId, discountAmount },
    });
  }

  async findAll() {
    return this.prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { usages: true } },
      },
    });
  }

  async create(dto: CreateCouponDto) {
    const existing = await this.prisma.coupon.findUnique({
      where: { code: dto.code.toUpperCase() },
    });

    if (existing) {
      throw new ConflictException(`Coupon with code '${dto.code}' already exists`);
    }

    return this.prisma.coupon.create({
      data: {
        ...dto,
        code: dto.code.toUpperCase(),
        startAt: new Date(dto.startAt),
        expiredAt: new Date(dto.expiredAt),
      },
    });
  }

  async delete(id: string) {
    return this.prisma.coupon.delete({
      where: { id },
    });
  }
}
