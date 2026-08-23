import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaymentStatus, ProductStatus, Role } from '@apexcore/types';
import { Prisma } from '@prisma/client';

export function calculatePercentageChange(current: number, previous: number): number {
  if (previous === 0) return current === 0 ? 0 : 100;
  return Number((((current - previous) / previous) * 100).toFixed(1));
}

function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboardAnalytics() {
    const today = startOfUtcDay(new Date());
    const currentPeriodStart = new Date(today);
    currentPeriodStart.setUTCDate(currentPeriodStart.getUTCDate() - 29);
    const previousPeriodStart = new Date(currentPeriodStart);
    previousPeriodStart.setUTCDate(previousPeriodStart.getUTCDate() - 30);
    const chartStart = new Date(today);
    chartStart.setUTCDate(chartStart.getUTCDate() - 13);

    const currentPeriod = { gte: currentPeriodStart };
    const previousPeriod = { gte: previousPeriodStart, lt: currentPeriodStart };
    const paidCurrentWhere = {
      paymentStatus: PaymentStatus.PAID,
      createdAt: currentPeriod,
    };
    const paidPreviousWhere = {
      paymentStatus: PaymentStatus.PAID,
      createdAt: previousPeriod,
    };

    const [
      totalOrders,
      totalCustomers,
      allTimePaid,
      currentPaid,
      previousPaid,
      currentOrderCount,
      previousOrderCount,
      currentCustomerCount,
      previousCustomerCount,
      lowStockCount,
      chartOrders,
      recentOrders,
      recentUsers,
      recentProducts,
      topOrderItems,
    ] = await Promise.all([
      this.prisma.order.count(),
      this.prisma.user.count({ where: { role: Role.CUSTOMER, isActive: true } }),
      this.prisma.order.aggregate({
        where: { paymentStatus: PaymentStatus.PAID },
        _sum: { total: true },
        _avg: { total: true },
      }),
      this.prisma.order.aggregate({ where: paidCurrentWhere, _sum: { total: true }, _avg: { total: true } }),
      this.prisma.order.aggregate({ where: paidPreviousWhere, _sum: { total: true }, _avg: { total: true } }),
      this.prisma.order.count({ where: { createdAt: currentPeriod } }),
      this.prisma.order.count({ where: { createdAt: previousPeriod } }),
      this.prisma.user.count({
        where: { role: Role.CUSTOMER, isActive: true, createdAt: currentPeriod },
      }),
      this.prisma.user.count({
        where: { role: Role.CUSTOMER, isActive: true, createdAt: previousPeriod },
      }),
      this.prisma.productVariant.count({
        where: {
          stock: { lte: 5 },
          status: { in: [ProductStatus.ACTIVE, ProductStatus.OUT_OF_STOCK] },
          product: { status: ProductStatus.ACTIVE },
        },
      }),
      this.prisma.order.findMany({
        where: { paymentStatus: PaymentStatus.PAID, createdAt: { gte: chartStart } },
        select: { total: true, createdAt: true },
      }),
      this.prisma.order.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { fullName: true, email: true } },
          items: true,
        },
      }),
      this.prisma.user.findMany({
        take: 5,
        where: { role: Role.CUSTOMER },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          createdAt: true,
        },
      }),
      this.prisma.product.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          brand: true,
          category: true,
          images: { where: { isPrimary: true } },
        },
      }),
      this.prisma.orderItem.groupBy({
        by: ['productId', 'productName', 'image'],
        where: { order: { paymentStatus: PaymentStatus.PAID } },
        _sum: { quantity: true, subtotal: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 5,
      }),
    ]);

    const totalRevenue = allTimePaid._sum.total ?? 0;
    const averageOrderValue = Math.round(allTimePaid._avg.total ?? 0);
    const currentRevenue = currentPaid._sum.total ?? 0;
    const previousRevenue = previousPaid._sum.total ?? 0;
    const currentAov = currentPaid._avg.total ?? 0;
    const previousAov = previousPaid._avg.total ?? 0;

    // Generate revenue timeline for last 14 days
    const revenueTimelineMap: Record<string, { date: string; revenue: number; orders: number }> = {};

    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      revenueTimelineMap[key] = { date: key.slice(5), revenue: 0, orders: 0 };
    }

    chartOrders.forEach((order) => {
      const key = new Date(order.createdAt).toISOString().slice(0, 10);
      if (revenueTimelineMap[key]) {
        revenueTimelineMap[key].revenue += order.total;
        revenueTimelineMap[key].orders += 1;
      }
    });

    const topProducts = topOrderItems.map((item) => ({
      id: item.productId,
      name: item.productName,
      image: item.image,
      salesCount: item._sum.quantity || 0,
      revenue: item._sum.subtotal || 0,
    }));

    return {
      revenue: totalRevenue,
      revenueGrowth: calculatePercentageChange(currentRevenue, previousRevenue),
      totalOrders,
      ordersGrowth: calculatePercentageChange(currentOrderCount, previousOrderCount),
      totalCustomers,
      customersGrowth: calculatePercentageChange(currentCustomerCount, previousCustomerCount),
      averageOrderValue,
      aovGrowth: calculatePercentageChange(currentAov, previousAov),
      lowStockCount,
      revenueChart: Object.values(revenueTimelineMap),
      recentOrders,
      recentUsers,
      recentProducts,
      topProducts,
    };
  }

  async getAllUsers(page = 1, limit = 20, search?: string) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));
    const skip = (safePage - 1) * safeLimit;
    const where: Prisma.UserWhereInput = { role: Role.CUSTOMER };

    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [total, users] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        skip,
        take: safeLimit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          role: true,
          isActive: true,
          createdAt: true,
          _count: {
            select: { orders: true, reviews: true },
          },
        },
      }),
    ]);

    return {
      data: users,
      meta: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: Math.ceil(total / safeLimit),
      },
    };
  }

  async toggleUserStatus(userId: string, isActive: boolean) {
    const changed = await this.prisma.user.updateMany({
      where: { id: userId, role: Role.CUSTOMER },
      data: { isActive },
    });
    if (changed.count === 0) {
      throw new NotFoundException('Customer not found');
    }

    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        email: true,
        isActive: true,
      },
    });
  }
}
