import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Optional,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, randomUUID, timingSafeEqual } from 'crypto';
import { Prisma } from '@prisma/client';
import {
  NotificationType,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '@apexcore/types';
import { InventoryService } from '../inventory/inventory.service';
import { PrismaService } from '../prisma/prisma.service';

export interface PaymentWebhookPayload {
  gatewayEventId: string;
  transactionId: string;
  orderId: string;
  amount: number;
  status: 'SUCCESS' | 'FAILED';
  signature: string;
}

@Injectable()
export class PaymentsService {
  private readonly inventory: InventoryService;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    @Optional() inventory?: InventoryService,
  ) {
    this.inventory = inventory ?? new InventoryService(prisma);
  }

  async createPaymentUrl(userId: string, orderId: string, method: PaymentMethod) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { payment: true },
    });
    if (!order) throw new NotFoundException('Order not found');
    if (order.userId !== userId) throw new ForbiddenException('You do not own this order');
    if (method === PaymentMethod.COD || order.paymentMethod === PaymentMethod.COD) {
      throw new BadRequestException('COD orders do not create an online payment intent');
    }
    if (order.paymentMethod !== method) {
      throw new BadRequestException('Payment method cannot be changed after checkout');
    }
    if (order.paymentStatus === PaymentStatus.PAID) {
      throw new BadRequestException('Order is already paid');
    }
    if (order.paymentExpiresAt && order.paymentExpiresAt <= new Date()) {
      throw new BadRequestException('Payment window has expired');
    }

    const checkoutBaseUrl = this.config.get<string>('PAYMENT_CHECKOUT_URL');
    if (!checkoutBaseUrl) {
      throw new ServiceUnavailableException(
        'Online payments are disabled until a real payment gateway is configured',
      );
    }

    const transactionId = order.payment?.transactionId ?? `TXN-${randomUUID()}`;
    await this.prisma.payment.upsert({
      where: { orderId },
      create: {
        orderId,
        method,
        amount: order.total,
        status: PaymentStatus.PENDING,
        transactionId,
      },
      update: { status: PaymentStatus.PENDING, transactionId },
    });

    const secret = this.config.getOrThrow<string>('PAYMENT_WEBHOOK_SECRET');
    const checkoutSignature = createHmac('sha256', secret)
      .update(`${transactionId}.${orderId}.${order.total}`)
      .digest('hex');
    const redirectUrl = new URL(checkoutBaseUrl);
    redirectUrl.searchParams.set('transactionId', transactionId);
    redirectUrl.searchParams.set('orderId', orderId);
    redirectUrl.searchParams.set('amount', String(order.total));
    redirectUrl.searchParams.set('signature', checkoutSignature);
    redirectUrl.searchParams.set(
      'returnUrl',
      `${this.config.getOrThrow<string>('APP_URL')}/checkout/success?orderId=${orderId}`,
    );

    return {
      orderId,
      orderNumber: order.orderNumber,
      amount: order.total,
      method,
      transactionId,
      redirectUrl: redirectUrl.toString(),
      expiresAt: order.paymentExpiresAt,
    };
  }

  async processWebhook(payload: PaymentWebhookPayload) {
    this.verifyWebhookSignature(payload);
    if (!Number.isSafeInteger(payload.amount) || payload.amount < 0) {
      throw new BadRequestException('Webhook amount must be a non-negative integer');
    }

    const duplicate = await this.prisma.paymentEvent.findUnique({
      where: { gatewayEventId: payload.gatewayEventId },
      include: { payment: true },
    });
    if (duplicate) return { success: true, duplicate: true, payment: duplicate.payment };

    return this.prisma.$transaction(
      async (tx) => {
        const payment = await tx.payment.findUnique({
          where: { transactionId: payload.transactionId },
          include: { order: { include: { couponUsage: true } } },
        });
        if (!payment || payment.orderId !== payload.orderId) {
          throw new NotFoundException('Payment transaction does not match the order');
        }
        if (payment.order.paymentMethod === PaymentMethod.COD) {
          throw new BadRequestException('COD orders cannot receive gateway webhooks');
        }
        if (payment.amount !== payload.amount || payment.order.total !== payload.amount) {
          throw new BadRequestException('Webhook amount does not match the order total');
        }

        const safePayload = {
          gatewayEventId: payload.gatewayEventId,
          transactionId: payload.transactionId,
          orderId: payload.orderId,
          amount: payload.amount,
          status: payload.status,
        };

        if (payload.status === 'SUCCESS') {
          if (payment.order.status === OrderStatus.CANCELLED) {
            const updated = await tx.payment.update({
              where: { id: payment.id },
              data: {
                status: PaymentStatus.REFUND_PENDING,
                metadata: safePayload,
              },
            });
            await tx.paymentEvent.create({
              data: {
                gatewayEventId: payload.gatewayEventId,
                paymentId: payment.id,
                status: PaymentStatus.REFUND_PENDING,
                payload: safePayload,
              },
            });
            await tx.outboxEvent.create({
              data: {
                orderId: payment.orderId,
                topic: 'payment.refund_required',
                payload: safePayload,
              },
            });
            return { success: true, duplicate: false, payment: updated, refundRequired: true };
          }

          if (payment.status !== PaymentStatus.PAID) {
            await this.inventory.commit(tx, payment.orderId);
          }
          const updated = await tx.payment.update({
            where: { id: payment.id },
            data: { status: PaymentStatus.PAID, paidAt: new Date(), metadata: safePayload },
          });
          if (payment.order.status === OrderStatus.PENDING) {
            await tx.order.update({
              where: { id: payment.orderId },
              data: { paymentStatus: PaymentStatus.PAID, status: OrderStatus.CONFIRMED },
            });
            await tx.orderStatusHistory.create({
              data: {
                orderId: payment.orderId,
                fromStatus: OrderStatus.PENDING,
                toStatus: OrderStatus.CONFIRMED,
                note: 'Confirmed by verified payment webhook',
              },
            });
          } else {
            await tx.order.update({
              where: { id: payment.orderId },
              data: { paymentStatus: PaymentStatus.PAID },
            });
          }
          await tx.paymentEvent.create({
            data: {
              gatewayEventId: payload.gatewayEventId,
              paymentId: payment.id,
              status: PaymentStatus.PAID,
              payload: safePayload,
            },
          });
          await tx.notification.create({
            data: {
              userId: payment.order.userId,
              type: NotificationType.PAYMENT_SUCCESS,
              title: 'Payment confirmed',
              message: `Payment for order #${payment.order.orderNumber} was confirmed.`,
              data: { orderId: payment.orderId, transactionId: payment.transactionId },
            },
          });
          await tx.outboxEvent.create({
            data: {
              orderId: payment.orderId,
              topic: 'payment.succeeded',
              payload: safePayload,
            },
          });
          return { success: true, duplicate: false, payment: updated };
        }

        if (payment.status === PaymentStatus.PAID) {
          throw new ConflictException('A paid transaction cannot be changed to failed');
        }
        await this.inventory.release(tx, payment.orderId);
        if (payment.order.couponUsage) {
          await tx.couponUsage.delete({ where: { id: payment.order.couponUsage.id } });
          await tx.coupon.update({
            where: { id: payment.order.couponUsage.couponId },
            data: { usedCount: { decrement: 1 } },
          });
        }
        const updated = await tx.payment.update({
          where: { id: payment.id },
          data: { status: PaymentStatus.FAILED, failedAt: new Date(), metadata: safePayload },
        });
        await tx.order.update({
          where: { id: payment.orderId },
          data: { paymentStatus: PaymentStatus.FAILED, status: OrderStatus.CANCELLED },
        });
        await tx.paymentEvent.create({
          data: {
            gatewayEventId: payload.gatewayEventId,
            paymentId: payment.id,
            status: PaymentStatus.FAILED,
            payload: safePayload,
          },
        });
        await tx.orderStatusHistory.create({
          data: {
            orderId: payment.orderId,
            fromStatus: payment.order.status,
            toStatus: OrderStatus.CANCELLED,
            note: 'Payment gateway reported failure',
          },
        });
        return { success: true, duplicate: false, payment: updated };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  private verifyWebhookSignature(payload: PaymentWebhookPayload): void {
    const secret = this.config.getOrThrow<string>('PAYMENT_WEBHOOK_SECRET');
    const expected = createHmac('sha256', secret)
      .update(
        `${payload.gatewayEventId}.${payload.transactionId}.${payload.orderId}.${payload.amount}.${payload.status}`,
      )
      .digest('hex');
    const supplied = payload.signature?.toLowerCase() ?? '';
    if (
      supplied.length !== expected.length ||
      !timingSafeEqual(Buffer.from(supplied, 'utf8'), Buffer.from(expected, 'utf8'))
    ) {
      throw new UnauthorizedException('Invalid payment webhook signature');
    }
  }
}
