import { Test, TestingModule } from '@nestjs/testing';
import { OrdersService } from './orders.service';
import { PrismaService } from '../prisma/prisma.service';
import { OrderStatus, PaymentMethod, ShippingMethod } from '@apexcore/types';
import { BadRequestException } from '@nestjs/common';

describe('OrdersService', () => {
  let service: OrdersService;
  let prisma: PrismaService;

  const mockPrismaService = {
    $transaction: jest.fn(),
    order: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
    },
    payment: {
      update: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
    prisma = module.get<PrismaService>(PrismaService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('updateOrderStatusAdmin state machine validation', () => {
    it('should reject illegal state transitions (e.g. DELIVERED -> PENDING)', async () => {
      const mockOrder = {
        id: 'order-1',
        status: OrderStatus.DELIVERED,
        paymentMethod: PaymentMethod.COD,
      };

      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        const tx = {
          order: {
            findUnique: jest.fn().mockResolvedValue(mockOrder),
            update: jest.fn(),
          },
        };
        return callback(tx);
      });

      await expect(
        service.updateOrderStatusAdmin('order-1', { status: OrderStatus.PENDING }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should permit valid transition from PENDING to CONFIRMED', async () => {
      const mockOrder = {
        id: 'order-1',
        orderNumber: 'APX-20260814-123456',
        userId: 'user-1',
        status: OrderStatus.PENDING,
        paymentMethod: PaymentMethod.COD,
        note: null,
      };

      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        const tx = {
          order: {
            findUnique: jest.fn().mockResolvedValue(mockOrder),
            update: jest.fn().mockResolvedValue({ ...mockOrder, status: OrderStatus.CONFIRMED }),
          },
          notification: {
            create: jest.fn().mockResolvedValue({}),
          },
        };
        return callback(tx);
      });

      const result = await service.updateOrderStatusAdmin('order-1', {
        status: OrderStatus.CONFIRMED,
      });

      expect(result.status).toBe(OrderStatus.CONFIRMED);
    });
  });

  describe('createOrder idempotency', () => {
    it('returns the original order when the same checkout key is retried', async () => {
      const existingOrder = { id: 'order-1', orderNumber: 'APX-EXISTING' };
      mockPrismaService.order.findFirst.mockResolvedValue(existingOrder);

      await expect(
        service.createOrder(
          'user-1',
          {
            shippingAddress: {
              fullName: 'A Customer',
              phone: '0900000000',
              province: 'HCM',
              district: 'District 1',
              ward: 'Ben Nghe',
              addressLine: '1 Example Street',
            },
            shippingMethod: ShippingMethod.STANDARD,
            paymentMethod: PaymentMethod.COD,
          },
          'checkout-key-1',
        ),
      ).resolves.toBe(existingOrder);
      expect(mockPrismaService.$transaction).not.toHaveBeenCalled();
    });
  });
});
