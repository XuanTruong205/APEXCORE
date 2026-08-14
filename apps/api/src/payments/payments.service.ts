import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaymentMethod, PaymentStatus, OrderStatus } from '@apexcore/types';

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  async createPaymentUrl(orderId: string, method: PaymentMethod) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { payment: true },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.paymentStatus === PaymentStatus.PAID) {
      throw new BadRequestException('Order is already paid');
    }

    const transactionId = `TXN-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    await this.prisma.payment.upsert({
      where: { orderId },
      create: {
        orderId,
        method,
        amount: order.total,
        status: PaymentStatus.PENDING,
        transactionId,
      },
      update: {
        method,
        status: PaymentStatus.PENDING,
        transactionId,
      },
    });

    // In a production environment, this generates VNPay / MoMo / Stripe checkout URLs
    // For portfolio demonstration, we provide a secure direct gateway simulation endpoint
    const redirectUrl = `http://localhost:3000/checkout/success?orderNumber=${order.orderNumber}&txn=${transactionId}&status=success`;

    return {
      orderId,
      orderNumber: order.orderNumber,
      amount: order.total,
      method,
      transactionId,
      redirectUrl,
    };
  }

  async processWebhook(payload: {
    transactionId: string;
    orderId: string;
    status: 'SUCCESS' | 'FAILED';
    signature: string;
  }) {
    const payment = await this.prisma.payment.findFirst({
      where: {
        OR: [{ transactionId: payload.transactionId }, { orderId: payload.orderId }],
      },
      include: { order: true },
    });

    if (!payment) {
      throw new NotFoundException('Payment record not found');
    }

    const isSuccess = payload.status === 'SUCCESS';
    const newStatus = isSuccess ? PaymentStatus.PAID : PaymentStatus.FAILED;

    const updatedPayment = await this.prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: newStatus,
        paidAt: isSuccess ? new Date() : null,
        failedAt: !isSuccess ? new Date() : null,
        metadata: payload,
      },
    });

    if (isSuccess) {
      await this.prisma.order.update({
        where: { id: payment.orderId },
        data: {
          paymentStatus: PaymentStatus.PAID,
          status: OrderStatus.CONFIRMED,
        },
      });
    }

    return {
      success: true,
      payment: updatedPayment,
    };
  }
}
