import { Test, TestingModule } from '@nestjs/testing';
import { CouponsService } from './coupons.service';
import { PrismaService } from '../prisma/prisma.service';
import { CouponType } from '@apexcore/types';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('CouponsService', () => {
  let service: CouponsService;
  let prisma: PrismaService;

  const mockPrismaService = {
    coupon: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    },
    couponUsage: {
      count: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CouponsService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<CouponsService>(CouponsService);
    prisma = module.get<PrismaService>(PrismaService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validateCoupon', () => {
    it('should throw NotFoundException if coupon does not exist', async () => {
      mockPrismaService.coupon.findUnique.mockResolvedValue(null);

      await expect(
        service.validateCoupon('user-1', { code: 'INVALID', orderSubtotal: 500000 }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should calculate 10% discount correctly when valid', async () => {
      const mockCoupon = {
        id: 'coupon-1',
        code: 'WELCOME10',
        type: CouponType.PERCENTAGE,
        value: 10,
        minimumOrder: 500000,
        maximumDiscount: 200000,
        usageLimit: 100,
        usedCount: 5,
        usagePerUser: 1,
        startAt: new Date(Date.now() - 86400000),
        expiredAt: new Date(Date.now() + 86400000),
        active: true,
      };

      mockPrismaService.coupon.findUnique.mockResolvedValue(mockCoupon);
      mockPrismaService.couponUsage.count.mockResolvedValue(0);

      const result = await service.validateCoupon('user-1', {
        code: 'WELCOME10',
        orderSubtotal: 1000000,
      });

      expect(result.valid).toBe(true);
      expect(result.discountAmount).toBe(100000); // 10% of 1,000,000
      expect(result.freeShipping).toBe(false);
    });

    it('should cap discount amount at maximumDiscount', async () => {
      const mockCoupon = {
        id: 'coupon-1',
        code: 'BIG20',
        type: CouponType.PERCENTAGE,
        value: 20,
        minimumOrder: 1000000,
        maximumDiscount: 150000,
        usageLimit: 100,
        usedCount: 0,
        usagePerUser: 1,
        startAt: new Date(Date.now() - 86400000),
        expiredAt: new Date(Date.now() + 86400000),
        active: true,
      };

      mockPrismaService.coupon.findUnique.mockResolvedValue(mockCoupon);
      mockPrismaService.couponUsage.count.mockResolvedValue(0);

      const result = await service.validateCoupon('user-1', {
        code: 'BIG20',
        orderSubtotal: 2000000, // 20% would be 400,000, but cap is 150,000
      });

      expect(result.valid).toBe(true);
      expect(result.discountAmount).toBe(150000);
    });

    it('should throw BadRequestException if subtotal is below minimum order', async () => {
      const mockCoupon = {
        id: 'coupon-1',
        code: 'MIN1M',
        type: CouponType.PERCENTAGE,
        value: 10,
        minimumOrder: 1000000,
        active: true,
        startAt: new Date(Date.now() - 86400000),
        expiredAt: new Date(Date.now() + 86400000),
      };

      mockPrismaService.coupon.findUnique.mockResolvedValue(mockCoupon);

      await expect(
        service.validateCoupon('user-1', { code: 'MIN1M', orderSubtotal: 500000 }),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
