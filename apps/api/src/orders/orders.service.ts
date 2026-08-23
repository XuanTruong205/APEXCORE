import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Prisma, InventoryReservationStatus } from '@prisma/client';
import {
  NotificationType,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '@apexcore/types';
import { PrismaService } from '../prisma/prisma.service';
import { CouponsService } from '../coupons/coupons.service';
import { InventoryService } from '../inventory/inventory.service';
import { PricingService } from '../pricing/pricing.service';
import { CancelOrderDto, CreateOrderDto, UpdateOrderStatusDto } from './dto/order.dto';

@Injectable()
export class OrdersService {
  private readonly pricing: PricingService;
  private readonly coupons: CouponsService;
  private readonly inventory: InventoryService;

  constructor(
    private readonly prisma: PrismaService,
    @Optional() pricing?: PricingService,
    @Optional() coupons?: CouponsService,
    @Optional() inventory?: InventoryService,
  ) {
    this.pricing = pricing ?? new PricingService();
    this.coupons = coupons ?? new CouponsService(prisma, this.pricing);
    this.inventory = inventory ?? new InventoryService(prisma);
  }

  async createOrder(userId: string, dto: CreateOrderDto, idempotencyKey?: string) {
    if (!idempotencyKey || idempotencyKey.length < 8 || idempotencyKey.length > 128) {
      throw new BadRequestException('A valid Idempotency-Key header is required');
    }

    const existing = await this.prisma.order.findFirst({
      where: { userId, idempotencyKey },
      include: { items: true, payment: true, shipment: true },
    });
    if (existing) return existing;

    return this.runSerializable(async (tx) => {
      const retried = await tx.order.findFirst({
        where: { userId, idempotencyKey },
        include: { items: true, payment: true, shipment: true },
      });
      if (retried) return retried;

      const itemsToOrder = await this.resolveOrderLines(tx, userId, dto);
      const seenVariants = new Set<string>();
      for (const line of itemsToOrder) {
        if (seenVariants.has(line.variantId)) {
          throw new BadRequestException('An order cannot contain duplicate variant lines');
        }
        seenVariants.add(line.variantId);
      }

      const snapshotItems: Array<{
        productId: string;
        variantId: string;
        productName: string;
        sku: string;
        image: string;
        colorName: string;
        sizeName: string;
        unitPrice: number;
        quantity: number;
        subtotal: number;
      }> = [];

      const variants = await tx.productVariant.findMany({
        where: { id: { in: itemsToOrder.map(({ variantId }) => variantId) } },
        include: {
          color: true,
          size: true,
          product: { include: { images: { where: { isPrimary: true } } } },
        },
      });
      const variantsById = new Map(variants.map((variant) => [variant.id, variant]));

      for (const item of itemsToOrder) {
        const variant = variantsById.get(item.variantId);
        if (!variant || variant.status !== 'ACTIVE' || variant.product.status !== 'ACTIVE') {
          throw new BadRequestException(`Item '${variant?.sku ?? item.variantId}' is unavailable`);
        }
        const available = variant.stock - variant.reservedStock;
        if (item.quantity > available) {
          throw new BadRequestException(
            `Insufficient stock for '${variant.product.name}'. Only ${available} available.`,
          );
        }
        const unitPrice =
          variant.priceOverride ?? variant.product.salePrice ?? variant.product.basePrice;
        snapshotItems.push({
          productId: variant.productId,
          variantId: variant.id,
          productName: variant.product.name,
          sku: variant.sku,
          image:
            variant.product.images[0]?.url ??
            'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80',
          colorName: variant.color.name,
          sizeName: variant.size.name,
          unitPrice,
          quantity: item.quantity,
          subtotal: unitPrice * item.quantity,
        });
      }

      const rawSubtotal = snapshotItems.reduce((sum, item) => sum + item.subtotal, 0);
      const coupon = dto.couponCode
        ? await this.coupons.resolveForCheckout(userId, dto.couponCode, rawSubtotal, tx)
        : null;
      const quote = this.pricing.quote({
        lines: snapshotItems.map(({ unitPrice, quantity }) => ({ unitPrice, quantity })),
        shippingMethod: dto.shippingMethod,
        coupon: coupon
          ? {
              type: coupon.type as any,
              value: coupon.value,
              maximumDiscount: coupon.maximumDiscount,
            }
          : null,
      });

      const now = new Date();
      const paymentExpiresAt =
        dto.paymentMethod === PaymentMethod.COD
          ? null
          : new Date(now.getTime() + 15 * 60 * 1000);
      const orderNumber = `APX-${now.toISOString().slice(0, 10).replace(/-/g, '')}-${randomUUID()
        .replace(/-/g, '')
        .slice(0, 10)
        .toUpperCase()}`;

      const order = await tx.order.create({
        data: {
          orderNumber,
          idempotencyKey,
          userId,
          status: OrderStatus.PENDING,
          subtotal: quote.subtotal,
          discount: quote.discount,
          shippingFee: quote.shippingFee,
          total: quote.total,
          shippingAddress: dto.shippingAddress as unknown as Prisma.InputJsonValue,
          shippingMethod: dto.shippingMethod,
          paymentMethod: dto.paymentMethod,
          paymentStatus:
            dto.paymentMethod === PaymentMethod.COD ? PaymentStatus.UNPAID : PaymentStatus.PENDING,
          couponCode: coupon?.code ?? null,
          note: dto.note ?? null,
          paymentExpiresAt,
          items: { create: snapshotItems },
        },
        include: { items: true },
      });

      const reservationExpiry = paymentExpiresAt ?? new Date(now.getTime() + 24 * 60 * 60 * 1000);
      await this.inventory.reserve(tx, order.id, itemsToOrder, reservationExpiry);
      if (dto.paymentMethod === PaymentMethod.COD) {
        await this.inventory.commit(tx, order.id);
      }

      if (coupon) {
        await this.coupons.consume(tx, coupon.id, userId, order.id, quote.discount);
      }

      await tx.payment.create({
        data: {
          orderId: order.id,
          method: dto.paymentMethod,
          amount: quote.total,
          status:
            dto.paymentMethod === PaymentMethod.COD ? PaymentStatus.UNPAID : PaymentStatus.PENDING,
        },
      });
      await tx.orderStatusHistory.create({
        data: { orderId: order.id, toStatus: OrderStatus.PENDING, actorId: userId },
      });
      await tx.notification.create({
        data: {
          userId,
          type: NotificationType.ORDER_CREATED,
          title: 'Order Placed Successfully',
          message: `Order #${orderNumber} for ${quote.total.toLocaleString('vi-VN')}đ was created.`,
          data: { orderId: order.id, orderNumber },
        },
      });
      await tx.outboxEvent.create({
        data: {
          orderId: order.id,
          topic: 'order.created',
          payload: { orderId: order.id, orderNumber, userId },
        },
      });

      if (!dto.items?.length) {
        const cart = await tx.cart.findUnique({ where: { userId } });
        if (cart) await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      }

      return order;
    });
  }

  async getUserOrders(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      include: { items: true, payment: true, shipment: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getOrderById(userId: string, orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: true,
        payment: true,
        shipment: true,
        statusHistory: { orderBy: { createdAt: 'asc' } },
        user: { select: { id: true, fullName: true, email: true, phone: true } },
      },
    });
    if (!order) throw new NotFoundException('Order not found');
    if (order.userId !== userId) throw new ForbiddenException('Unauthorized access to this order');
    return order;
  }

  async cancelOrder(userId: string, orderId: string, dto: CancelOrderDto) {
    return this.runSerializable(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: { payment: true, couponUsage: true },
      });
      if (!order || order.userId !== userId) {
        throw new NotFoundException('Order not found or unauthorized');
      }
      if (![OrderStatus.PENDING, OrderStatus.CONFIRMED].includes(order.status as OrderStatus)) {
        throw new BadRequestException(`Cannot cancel order with status '${order.status}'`);
      }
      if (order.paymentStatus === PaymentStatus.PAID) {
        throw new BadRequestException('Paid orders require the refund workflow');
      }
      return this.cancelInTransaction(tx, order, dto.reason, userId);
    });
  }

  async findAllAdmin(page = 1, limit = 20, status?: OrderStatus, search?: string) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));
    const skip = (safePage - 1) * safeLimit;
    const where: Prisma.OrderWhereInput = {};
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { orderNumber: { contains: search, mode: 'insensitive' } },
        { user: { fullName: { contains: search, mode: 'insensitive' } } },
        { user: { email: { contains: search, mode: 'insensitive' } } },
      ];
    }
    const [total, orders] = await Promise.all([
      this.prisma.order.count({ where }),
      this.prisma.order.findMany({
        where,
        skip,
        take: safeLimit,
        orderBy: { createdAt: 'desc' },
        include: {
          items: true,
          payment: true,
          shipment: true,
          user: { select: { id: true, fullName: true, email: true, phone: true } },
        },
      }),
    ]);
    const totalPages = Math.ceil(total / safeLimit);
    return {
      data: orders,
      meta: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages,
        hasNextPage: safePage < totalPages,
        hasPrevPage: safePage > 1,
      },
    };
  }

  async updateOrderStatusAdmin(orderId: string, dto: UpdateOrderStatusDto, actorId?: string) {
    return this.runSerializable(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: { payment: true, shipment: true, couponUsage: true },
      });
      if (!order) throw new NotFoundException('Order not found');

      const validTransitions: Record<OrderStatus, OrderStatus[]> = {
        [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
        [OrderStatus.CONFIRMED]: [OrderStatus.PROCESSING, OrderStatus.CANCELLED],
        [OrderStatus.PROCESSING]: [OrderStatus.READY_TO_SHIP, OrderStatus.CANCELLED],
        [OrderStatus.READY_TO_SHIP]: [OrderStatus.SHIPPING],
        [OrderStatus.SHIPPING]: [OrderStatus.DELIVERED],
        [OrderStatus.DELIVERED]: [OrderStatus.COMPLETED, OrderStatus.RETURN_REQUESTED],
        [OrderStatus.COMPLETED]: [OrderStatus.RETURN_REQUESTED],
        [OrderStatus.CANCELLED]: [],
        [OrderStatus.RETURN_REQUESTED]: [OrderStatus.RETURNED, OrderStatus.DELIVERED],
        [OrderStatus.RETURNED]: [OrderStatus.REFUNDED],
        [OrderStatus.REFUNDED]: [],
      };
      if (!validTransitions[order.status as OrderStatus]?.includes(dto.status)) {
        throw new BadRequestException(
          `Invalid state transition: Cannot change order from '${order.status}' to '${dto.status}'`,
        );
      }

      if (
        dto.status === OrderStatus.CONFIRMED &&
        order.paymentMethod !== PaymentMethod.COD &&
        order.paymentStatus !== PaymentStatus.PAID
      ) {
        throw new BadRequestException('Online-payment orders can only be confirmed by a paid webhook');
      }
      if (dto.status === OrderStatus.CANCELLED) {
        if (order.paymentStatus === PaymentStatus.PAID) {
          throw new BadRequestException('Paid orders require the refund workflow');
        }
        return this.cancelInTransaction(tx, order, dto.note ?? 'Cancelled by operations', actorId);
      }
      if (dto.status === OrderStatus.SHIPPING) {
        if (!order.shipment && (!dto.trackingNumber || !dto.carrier)) {
          throw new BadRequestException('Carrier and tracking number are required before shipping');
        }
        if (dto.trackingNumber && dto.carrier) {
          await tx.shipment.upsert({
            where: { orderId },
            create: {
              orderId,
              trackingNumber: dto.trackingNumber,
              carrier: dto.carrier,
              status: 'SHIPPING',
              shippedAt: new Date(),
            },
            update: {
              trackingNumber: dto.trackingNumber,
              carrier: dto.carrier,
              status: 'SHIPPING',
              shippedAt: new Date(),
            },
          });
        }
      }

      await tx.order.update({
        where: { id: orderId },
        data: {
          status: dto.status,
          note: dto.note ? [order.note, dto.note].filter(Boolean).join(' | ') : order.note,
          ...(dto.status === OrderStatus.DELIVERED && order.paymentMethod === PaymentMethod.COD
            ? { paymentStatus: PaymentStatus.PAID }
            : {}),
        },
      });
      if (dto.status === OrderStatus.DELIVERED && order.paymentMethod === PaymentMethod.COD) {
        if (order.payment) {
          await tx.payment.update({
            where: { id: order.payment.id },
            data: { status: PaymentStatus.PAID, paidAt: new Date() },
          });
        }
        if (order.shipment) {
          await tx.shipment.update({
            where: { id: order.shipment.id },
            data: { status: 'DELIVERED', deliveredAt: new Date() },
          });
        }
      }
      await tx.orderStatusHistory.create({
        data: {
          orderId,
          fromStatus: order.status,
          toStatus: dto.status,
          actorId,
          note: dto.note,
        },
      });
      await tx.notification.create({
        data: {
          userId: order.userId,
          type:
            dto.status === OrderStatus.SHIPPING
              ? NotificationType.ORDER_SHIPPED
              : dto.status === OrderStatus.DELIVERED
                ? NotificationType.ORDER_DELIVERED
                : NotificationType.ORDER_CONFIRMED,
          title: `Order Status: ${dto.status}`,
          message: `Order #${order.orderNumber} is now ${dto.status}.`,
          data: { orderId, orderNumber: order.orderNumber, status: dto.status },
        },
      });
      await tx.outboxEvent.create({
        data: {
          orderId,
          topic: 'order.status_changed',
          payload: { orderId, from: order.status, to: dto.status },
        },
      });
      return tx.order.findUnique({
        where: { id: orderId },
        include: { items: true, payment: true, shipment: true },
      });
    });
  }

  async expirePendingPayments(limit = 100): Promise<{ expired: number }> {
    const reservations = await this.prisma.inventoryReservation.findMany({
      where: {
        status: InventoryReservationStatus.ACTIVE,
        expiresAt: { lte: new Date() },
        order: { status: OrderStatus.PENDING, paymentStatus: PaymentStatus.PENDING },
      },
      select: { orderId: true },
      distinct: ['orderId'],
      take: Math.min(500, Math.max(1, limit)),
    });
    let expired = 0;
    for (const { orderId } of reservations) {
      const changed = await this.runSerializable(async (tx) => {
        const order = await tx.order.findUnique({
          where: { id: orderId },
          include: { payment: true, couponUsage: true },
        });
        if (
          !order ||
          order.status !== OrderStatus.PENDING ||
          order.paymentStatus !== PaymentStatus.PENDING
        ) {
          return false;
        }
        await this.inventory.release(tx, orderId, true);
        await this.restoreCoupon(tx, order.couponUsage);
        await tx.order.update({
          where: { id: orderId },
          data: { status: OrderStatus.CANCELLED, paymentStatus: PaymentStatus.CANCELLED },
        });
        if (order.payment) {
          await tx.payment.update({
            where: { id: order.payment.id },
            data: { status: PaymentStatus.CANCELLED },
          });
        }
        await tx.orderStatusHistory.create({
          data: {
            orderId,
            fromStatus: order.status,
            toStatus: OrderStatus.CANCELLED,
            note: 'Payment window expired',
          },
        });
        return true;
      });
      if (changed) expired += 1;
    }
    return { expired };
  }

  private async resolveOrderLines(
    tx: Prisma.TransactionClient,
    userId: string,
    dto: CreateOrderDto,
  ): Promise<Array<{ variantId: string; quantity: number }>> {
    if (dto.items?.length) return dto.items;
    const cart = await tx.cart.findUnique({ where: { userId }, include: { items: true } });
    if (!cart?.items.length) throw new BadRequestException('Your shopping cart is empty');
    return cart.items.map(({ variantId, quantity }) => ({ variantId, quantity }));
  }

  private async cancelInTransaction(
    tx: Prisma.TransactionClient,
    order: {
      id: string;
      orderNumber: string;
      userId: string;
      status: string;
      note: string | null;
      payment: { id: string } | null;
      couponUsage: { id: string; couponId: string } | null;
    },
    reason: string,
    actorId?: string,
  ) {
    await this.inventory.release(tx, order.id);
    await this.inventory.restoreCommitted(tx, order.id);
    await this.restoreCoupon(tx, order.couponUsage);
    await tx.order.update({
      where: { id: order.id },
      data: {
        status: OrderStatus.CANCELLED,
        paymentStatus: PaymentStatus.CANCELLED,
        note: [order.note, `Cancel reason: ${reason}`].filter(Boolean).join(' | '),
      },
    });
    if (order.payment) {
      await tx.payment.update({
        where: { id: order.payment.id },
        data: { status: PaymentStatus.CANCELLED },
      });
    }
    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        fromStatus: order.status as OrderStatus,
        toStatus: OrderStatus.CANCELLED,
        actorId,
        note: reason,
      },
    });
    await tx.outboxEvent.create({
      data: {
        orderId: order.id,
        topic: 'order.cancelled',
        payload: { orderId: order.id, reason },
      },
    });
    return tx.order.findUnique({
      where: { id: order.id },
      include: { items: true, payment: true, shipment: true },
    });
  }

  private async restoreCoupon(
    tx: Prisma.TransactionClient,
    usage: { id: string; couponId: string } | null,
  ): Promise<void> {
    if (!usage) return;
    await tx.couponUsage.delete({ where: { id: usage.id } });
    await tx.coupon.update({
      where: { id: usage.couponId },
      data: { usedCount: { decrement: 1 } },
    });
  }

  private async runSerializable<T>(work: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
    let attempt = 0;
    for (;;) {
      try {
        return await this.prisma.$transaction(work, {
          isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
          timeout: 15_000,
        });
      } catch (error) {
        attempt += 1;
        if (
          attempt >= 3 ||
          !(error instanceof Prisma.PrismaClientKnownRequestError) ||
          error.code !== 'P2034'
        ) {
          throw error;
        }
      }
    }
  }
}
