import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ValidateCouponDto, CreateCouponDto } from './dto/coupon.dto';
import { CouponType, CouponValidationResult } from '@apexcore/types';

@Injectable()
export class CouponsService {
  constructor(private readonly prisma: PrismaService) {}

  async validateCoupon(
    userId: string,
    dto: ValidateCouponDto,
  ): Promise<CouponValidationResult> {
    const coupon = await this.prisma.coupon.findUnique({
      where: { code: dto.code.toUpperCase() },
    });

    if (!coupon || !coupon.active) {
      throw new NotFoundException(`Coupon '${dto.code}' is invalid or expired`);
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

    if (coupon.minimumOrder && dto.orderSubtotal < coupon.minimumOrder) {
      throw new BadRequestException(
        `Minimum order value of ${coupon.minimumOrder.toLocaleString('vi-VN')}đ required for this coupon`,
      );
    }

    // Check user usage limit
    const userUsages = await this.prisma.couponUsage.count({
      where: {
        couponId: coupon.id,
        userId,
      },
    });

    if (userUsages >= coupon.usagePerUser) {
      throw new BadRequestException('You have reached the usage limit for this coupon');
    }

    let discountAmount = 0;
    let freeShipping = false;

    if (coupon.type === CouponType.PERCENTAGE) {
      discountAmount = (dto.orderSubtotal * coupon.value) / 100;
      if (coupon.maximumDiscount && discountAmount > coupon.maximumDiscount) {
        discountAmount = coupon.maximumDiscount;
      }
    } else if (coupon.type === CouponType.FIXED_AMOUNT) {
      discountAmount = Math.min(coupon.value, dto.orderSubtotal);
    } else if (coupon.type === CouponType.FREE_SHIPPING) {
      freeShipping = true;
      discountAmount = 30000; // Standard shipping fee offset
    }

    return {
      valid: true,
      code: coupon.code,
      type: coupon.type as CouponType,
      discountAmount,
      freeShipping,
      message: `Coupon '${coupon.code}' applied successfully!`,
    };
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
