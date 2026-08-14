import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto, UpdateOrderStatusDto, CancelOrderDto } from './dto/order.dto';
import {
  OrderStatus,
  PaymentStatus,
  PaymentMethod,
  ShippingMethod,
  CouponType,
  InventoryTransactionType,
  NotificationType,
} from '@apexcore/types';
import { Prisma } from '@prisma/client';

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async createOrder(userId: string, dto: CreateOrderDto) {
    return this.prisma.$transaction(
      async (tx) => {
        // 1. Resolve order items
        let itemsToOrder: { variantId: string; quantity: number }[] = [];

        if (dto.items && dto.items.length > 0) {
          itemsToOrder = dto.items;
        } else {
          // Pull from user's active cart
          const cart = await tx.cart.findUnique({
            where: { userId },
            include: { items: true },
          });

          if (!cart || cart.items.length === 0) {
            throw new BadRequestException('Your shopping cart is empty');
          }

          itemsToOrder = cart.items.map((i) => ({
            variantId: i.variantId,
            quantity: i.quantity,
          }));
        }

        if (itemsToOrder.length === 0) {
          throw new BadRequestException('No items specified for this order');
        }

        // 2. Validate and snapshot each variant
        let subtotal = 0;
        const snapshotItems: {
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
        }[] = [];

        for (const item of itemsToOrder) {
          const variant = await tx.productVariant.findUnique({
            where: { id: item.variantId },
            include: {
              color: true,
              size: true,
              product: {
                include: {
                  images: { where: { isPrimary: true } },
                },
              },
            },
          });

          if (!variant || variant.status !== 'ACTIVE' || variant.product.status !== 'ACTIVE') {
            throw new BadRequestException(
              `Item variant '${variant?.sku || item.variantId}' is currently unavailable`,
            );
          }

          const availableStock = variant.stock - variant.reservedStock;
          if (item.quantity > availableStock) {
            throw new BadRequestException(
              `Insufficient stock for '${variant.product.name} (${variant.color.name}, ${variant.size.name})'. Only ${availableStock} available.`,
            );
          }

          const unitPrice =
            variant.priceOverride ?? variant.product.salePrice ?? variant.product.basePrice;
          const itemSubtotal = unitPrice * item.quantity;
          subtotal += itemSubtotal;

          const image =
            variant.product.images[0]?.url ||
            'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80';

          snapshotItems.push({
            productId: variant.productId,
            variantId: variant.id,
            productName: variant.product.name,
            sku: variant.sku,
            image,
            colorName: variant.color.name,
            sizeName: variant.size.name,
            unitPrice,
            quantity: item.quantity,
            subtotal: itemSubtotal,
          });

          // Atomically decrement stock
          const beforeQty = variant.stock;
          const afterQty = beforeQty - item.quantity;

          await tx.productVariant.update({
            where: { id: variant.id },
            data: {
              stock: afterQty,
              status: afterQty === 0 ? 'OUT_OF_STOCK' : 'ACTIVE',
            },
          });

          // Record inventory transaction
          await tx.inventoryTransaction.create({
            data: {
              variantId: variant.id,
              type: InventoryTransactionType.ORDER,
              quantity: -item.quantity,
              beforeQuantity: beforeQty,
              afterQuantity: afterQty,
              referenceType: 'ORDER',
              note: `Stock deducted for customer order`,
            },
          });
        }

        // 3. Handle Coupon & Discounts
        let discount = 0;
        let freeShipping = false;
        let couponRecord = null;

        if (dto.couponCode) {
          couponRecord = await tx.coupon.findUnique({
            where: { code: dto.couponCode.toUpperCase() },
          });

          if (couponRecord && couponRecord.active) {
            const now = new Date();
            const isValidDates = now >= couponRecord.startAt && now <= couponRecord.expiredAt;
            const hasUsageRemaining = !couponRecord.usageLimit || couponRecord.usedCount < couponRecord.usageLimit;
            const meetsMinimum = !couponRecord.minimumOrder || subtotal >= couponRecord.minimumOrder;

            if (isValidDates && hasUsageRemaining && meetsMinimum) {
              if (couponRecord.type === CouponType.PERCENTAGE) {
                discount = (subtotal * couponRecord.value) / 100;
                if (couponRecord.maximumDiscount && discount > couponRecord.maximumDiscount) {
                  discount = couponRecord.maximumDiscount;
                }
              } else if (couponRecord.type === CouponType.FIXED_AMOUNT) {
                discount = Math.min(couponRecord.value, subtotal);
              } else if (couponRecord.type === CouponType.FREE_SHIPPING) {
                freeShipping = true;
              }

              // Increment usage
              await tx.coupon.update({
                where: { id: couponRecord.id },
                data: { usedCount: { increment: 1 } },
              });
            }
          }
        }

        // 4. Calculate Shipping Fee
        let shippingFee = dto.shippingMethod === ShippingMethod.EXPRESS ? 60000 : 30000;
        if (freeShipping) {
          shippingFee = 0;
        }

        const total = Math.max(0, subtotal - discount + shippingFee);

        // 5. Generate unique Order Number: APX-YYYYMMDD-XXXXXX
        const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const randomSuffix = Math.floor(100000 + Math.random() * 900000);
        const orderNumber = `APX-${dateStr}-${randomSuffix}`;

        // 6. Create Order
        const order = await tx.order.create({
          data: {
            orderNumber,
            userId,
            status: OrderStatus.PENDING,
            subtotal,
            discount,
            shippingFee,
            total,
            shippingAddress: dto.shippingAddress as unknown as Prisma.InputJsonValue,
            shippingMethod: dto.shippingMethod,
            paymentMethod: dto.paymentMethod,
            paymentStatus:
              dto.paymentMethod === PaymentMethod.COD ? PaymentStatus.UNPAID : PaymentStatus.PENDING,
            couponCode: couponRecord?.code || null,
            note: dto.note || null,
            items: {
              create: snapshotItems,
            },
          },
          include: {
            items: true,
          },
        });

        // 7. Record Coupon Usage if applied
        if (couponRecord && discount > 0) {
          await tx.couponUsage.create({
            data: {
              couponId: couponRecord.id,
              userId,
              orderId: order.id,
              discountAmount: discount,
            },
          });
        }

        // 8. Create Payment Record
        await tx.payment.create({
          data: {
            orderId: order.id,
            method: dto.paymentMethod,
            amount: total,
            status:
              dto.paymentMethod === PaymentMethod.COD ? PaymentStatus.UNPAID : PaymentStatus.PENDING,
          },
        });

        // 9. Create Shipment Tracking Record
        const trackingNumber = `TRK-${orderNumber.replace('APX-', '')}`;
        const estimatedDelivery = new Date();
        estimatedDelivery.setDate(
          estimatedDelivery.getDate() + (dto.shippingMethod === ShippingMethod.EXPRESS ? 2 : 4),
        );

        await tx.shipment.create({
          data: {
            orderId: order.id,
            trackingNumber,
            carrier: 'APEX Express Logistics',
            status: 'LABEL_CREATED',
            estimatedDelivery,
          },
        });

        // 10. Clear user's Cart if checkout was from cart
        if (!dto.items || dto.items.length === 0) {
          const cart = await tx.cart.findUnique({ where: { userId } });
          if (cart) {
            await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
          }
        }

        // 11. Create In-App Notification
        await tx.notification.create({
          data: {
            userId,
            type: NotificationType.ORDER_CREATED,
            title: 'Order Placed Successfully',
            message: `Your order #${orderNumber} for ${total.toLocaleString('vi-VN')}đ has been placed and is pending confirmation.`,
            data: { orderId: order.id, orderNumber },
          },
        });

        return order;
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
        timeout: 15000,
      },
    );
  }

  async getUserOrders(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      include: {
        items: true,
        payment: true,
        shipment: true,
      },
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
        user: {
          select: { id: true, fullName: true, email: true, phone: true },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.userId !== userId) {
      throw new ForbiddenException('Unauthorized access to this order');
    }

    return order;
  }

  async cancelOrder(userId: string, orderId: string, dto: CancelOrderDto) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: { items: true, payment: true },
      });

      if (!order || order.userId !== userId) {
        throw new NotFoundException('Order not found or unauthorized');
      }

      // Customer can only cancel when PENDING or CONFIRMED
      if (order.status !== OrderStatus.PENDING && order.status !== OrderStatus.CONFIRMED) {
        throw new BadRequestException(
          `Cannot cancel order with status '${order.status}'. Please contact customer support.`,
        );
      }

      // Restore variant stock
      for (const item of order.items) {
        const variant = await tx.productVariant.findUnique({
          where: { id: item.variantId },
        });

        if (variant) {
          const beforeQty = variant.stock;
          const afterQty = beforeQty + item.quantity;

          await tx.productVariant.update({
            where: { id: variant.id },
            data: {
              stock: afterQty,
              status: 'ACTIVE',
            },
          });

          await tx.inventoryTransaction.create({
            data: {
              variantId: variant.id,
              type: InventoryTransactionType.CANCEL,
              quantity: item.quantity,
              beforeQuantity: beforeQty,
              afterQuantity: afterQty,
              referenceType: 'ORDER_CANCEL',
              referenceId: order.id,
              note: `Stock restored from cancelled order #${order.orderNumber}. Reason: ${dto.reason}`,
            },
          });
        }
      }

      // Update Order & Payment
      const updatedOrder = await tx.order.update({
        where: { id: orderId },
        data: {
          status: OrderStatus.CANCELLED,
          note: order.note ? `${order.note} | Cancel reason: ${dto.reason}` : `Cancel reason: ${dto.reason}`,
        },
        include: { items: true, payment: true, shipment: true },
      });

      if (order.payment) {
        await tx.payment.update({
          where: { id: order.payment.id },
          data: {
            status: PaymentStatus.CANCELLED,
          },
        });
      }

      return updatedOrder;
    });
  }

  async findAllAdmin(page = 1, limit = 20, status?: OrderStatus, search?: string) {
    const skip = (page - 1) * limit;
    const where: Prisma.OrderWhereInput = {};

    if (status) {
      where.status = status;
    }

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
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          items: true,
          payment: true,
          shipment: true,
          user: {
            select: { id: true, fullName: true, email: true, phone: true },
          },
        },
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data: orders,
      meta: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  async updateOrderStatusAdmin(orderId: string, dto: UpdateOrderStatusDto) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: { payment: true, shipment: true },
      });

      if (!order) {
        throw new NotFoundException('Order not found');
      }

      // Validate state machine transitions
      const validTransitions: Record<OrderStatus, OrderStatus[]> = {
        [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
        [OrderStatus.CONFIRMED]: [OrderStatus.PROCESSING, OrderStatus.CANCELLED],
        [OrderStatus.PROCESSING]: [OrderStatus.READY_TO_SHIP, OrderStatus.CANCELLED],
        [OrderStatus.READY_TO_SHIP]: [OrderStatus.SHIPPING, OrderStatus.CANCELLED],
        [OrderStatus.SHIPPING]: [OrderStatus.DELIVERED, OrderStatus.CANCELLED],
        [OrderStatus.DELIVERED]: [OrderStatus.COMPLETED, OrderStatus.RETURN_REQUESTED],
        [OrderStatus.COMPLETED]: [OrderStatus.RETURN_REQUESTED],
        [OrderStatus.CANCELLED]: [],
        [OrderStatus.RETURN_REQUESTED]: [OrderStatus.RETURNED, OrderStatus.DELIVERED],
        [OrderStatus.RETURNED]: [OrderStatus.REFUNDED],
        [OrderStatus.REFUNDED]: [],
      };

      const allowed = validTransitions[order.status as OrderStatus];
      if (!allowed || !allowed.includes(dto.status)) {
        throw new BadRequestException(
          `Invalid state transition: Cannot change order from '${order.status}' to '${dto.status}'`,
        );
      }

      const updated = await tx.order.update({
        where: { id: orderId },
        data: {
          status: dto.status,
          note: dto.note ? `${order.note || ''} | ${dto.note}` : order.note,
        },
        include: { items: true, payment: true, shipment: true },
      });

      // If delivered on COD, mark payment as PAID
      if (dto.status === OrderStatus.DELIVERED && order.paymentMethod === PaymentMethod.COD) {
        if (order.payment) {
          await tx.payment.update({
            where: { id: order.payment.id },
            data: { status: PaymentStatus.PAID, paidAt: new Date() },
          });
        }
      }

      // Notify customer
      let notifTitle = `Order Status: ${dto.status}`;
      if (dto.status === OrderStatus.CONFIRMED) notifTitle = 'Order Confirmed';
      if (dto.status === OrderStatus.SHIPPING) notifTitle = 'Order On The Way';
      if (dto.status === OrderStatus.DELIVERED) notifTitle = 'Order Delivered';

      await tx.notification.create({
        data: {
          userId: order.userId,
          type:
            dto.status === OrderStatus.SHIPPING
              ? NotificationType.ORDER_SHIPPED
              : dto.status === OrderStatus.DELIVERED
                ? NotificationType.ORDER_DELIVERED
                : NotificationType.ORDER_CONFIRMED,
          title: notifTitle,
          message: `Your order #${order.orderNumber} status changed to ${dto.status}.`,
          data: { orderId: order.id, status: dto.status },
        },
      });

      return updated;
    });
  }
}
