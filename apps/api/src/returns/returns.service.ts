import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import {
  NotificationType,
  OrderStatus,
  PaymentStatus,
  ReturnStatus,
} from '@apexcore/types';
import { InventoryService } from '../inventory/inventory.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReturnRequestDto, UpdateReturnStatusDto } from './dto/return.dto';

const ALLOWED_TRANSITIONS: Record<ReturnStatus, ReturnStatus[]> = {
  [ReturnStatus.REQUESTED]: [ReturnStatus.APPROVED, ReturnStatus.REJECTED],
  [ReturnStatus.APPROVED]: [ReturnStatus.RECEIVED, ReturnStatus.CLOSED],
  [ReturnStatus.REJECTED]: [ReturnStatus.CLOSED],
  [ReturnStatus.RECEIVED]: [ReturnStatus.REFUNDED, ReturnStatus.CLOSED],
  [ReturnStatus.REFUNDED]: [ReturnStatus.CLOSED],
  [ReturnStatus.CLOSED]: [],
};

@Injectable()
export class ReturnsService {
  private readonly inventory: InventoryService;

  constructor(
    private readonly prisma: PrismaService,
    @Optional() inventory?: InventoryService,
  ) {
    this.inventory = inventory ?? new InventoryService(prisma);
  }

  async create(userId: string, dto: CreateReturnRequestDto) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: dto.orderId },
        include: { items: true, returnRequest: true },
      });

      if (!order || order.userId !== userId) {
        throw new NotFoundException('Order not found or unauthorized');
      }
      if (![OrderStatus.DELIVERED, OrderStatus.COMPLETED].includes(order.status as OrderStatus)) {
        throw new BadRequestException('Returns can only be requested for delivered or completed orders');
      }
      if (order.returnRequest) {
        throw new BadRequestException('A return request has already been submitted for this order');
      }

      const requestedItems = dto.items?.length
        ? dto.items
        : order.items.map((item) => ({
            orderItemId: item.id,
            quantity: item.quantity,
            reason: dto.reason,
          }));
      const requestedIds = new Set<string>();
      const orderItems = new Map(order.items.map((item) => [item.id, item]));

      for (const item of requestedItems) {
        if (requestedIds.has(item.orderItemId)) {
          throw new BadRequestException('Each order item can only be included once in a return request');
        }
        requestedIds.add(item.orderItemId);
        const orderItem = orderItems.get(item.orderItemId);
        if (!orderItem || item.quantity > orderItem.quantity) {
          throw new BadRequestException('Return item or quantity does not belong to the order');
        }
      }

      const request = await tx.returnRequest.create({
        data: {
          orderId: order.id,
          userId,
          reason: dto.reason,
          description: dto.description,
          status: ReturnStatus.REQUESTED,
          orderStatusBeforeRequest: order.status,
          items: {
            create: requestedItems.map((item) => ({
              orderItemId: item.orderItemId,
              quantity: item.quantity,
              reason: item.reason ?? dto.reason,
            })),
          },
        },
        include: { items: { include: { orderItem: true } } },
      });

      await tx.order.update({
        where: { id: order.id },
        data: { status: OrderStatus.RETURN_REQUESTED },
      });
      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          fromStatus: order.status,
          toStatus: OrderStatus.RETURN_REQUESTED,
          actorId: userId,
          note: `Return requested: ${dto.reason}`,
        },
      });
      await tx.notification.create({
        data: {
          userId,
          type: NotificationType.ORDER_CONFIRMED,
          title: 'Return request received',
          message: `We received your return request for order #${order.orderNumber}.`,
          data: { orderId: order.id, returnId: request.id },
        },
      });
      await tx.outboxEvent.create({
        data: {
          orderId: order.id,
          topic: 'return.requested',
          payload: { returnId: request.id, orderId: order.id, userId },
        },
      });

      return request;
    });
  }

  async getUserReturns(userId: string) {
    return this.prisma.returnRequest.findMany({
      where: { userId },
      include: {
        items: { include: { orderItem: true } },
        order: { include: { items: true } },
      },
      orderBy: { requestedAt: 'desc' },
    });
  }

  async findAllAdmin() {
    return this.prisma.returnRequest.findMany({
      include: {
        items: { include: { orderItem: true } },
        order: { include: { items: true, payment: true } },
        user: { select: { id: true, fullName: true, email: true, phone: true } },
      },
      orderBy: { requestedAt: 'desc' },
    });
  }

  async updateStatus(returnId: string, dto: UpdateReturnStatusDto, actorId?: string) {
    return this.prisma.$transaction(async (tx) => {
      const request = await tx.returnRequest.findUnique({
        where: { id: returnId },
        include: {
          items: { include: { orderItem: true } },
          order: { include: { payment: true } },
        },
      });
      if (!request) throw new NotFoundException('Return request not found');

      const currentStatus = request.status as ReturnStatus;
      if (!ALLOWED_TRANSITIONS[currentStatus].includes(dto.status)) {
        throw new BadRequestException(
          `Invalid return transition: ${currentStatus} cannot change to ${dto.status}`,
        );
      }
      if (dto.items?.length && dto.status !== ReturnStatus.RECEIVED) {
        throw new BadRequestException('Inspection items can only be submitted when receiving a return');
      }

      let restockedAt = request.restockedAt;
      if (dto.status === ReturnStatus.RECEIVED) {
        if (request.restockedAt) {
          throw new BadRequestException('This return has already been inspected and restocked');
        }
        if (!dto.items || dto.items.length !== request.items.length) {
          throw new BadRequestException('Every return line must be inspected before receiving the return');
        }

        const inspections = new Map<string, boolean>();
        for (const item of dto.items) {
          if (inspections.has(item.returnItemId)) {
            throw new BadRequestException('Each return line can only be inspected once');
          }
          inspections.set(item.returnItemId, item.restockable);
        }
        if (request.items.some((item) => !inspections.has(item.id))) {
          throw new BadRequestException('Inspection does not match the requested return lines');
        }

        for (const item of request.items) {
          await tx.returnItem.updateMany({
            where: { id: item.id, returnRequestId: request.id },
            data: { restockable: inspections.get(item.id) ?? false },
          });
        }

        const sellableLines = request.items
          .filter((item) => inspections.get(item.id))
          .map((item) => ({ variantId: item.orderItem.variantId, quantity: item.quantity }));
        if (sellableLines.length) {
          await this.inventory.restock(tx, request.id, sellableLines);
        }
        restockedAt = new Date();
      }

      let refundAmount = request.refundAmount;
      let refundReference = request.refundReference;
      if (dto.status === ReturnStatus.REFUNDED) {
        if (!dto.refundReference?.trim()) {
          throw new BadRequestException('A gateway or manual refund reference is required');
        }
        if (!request.order.payment) {
          throw new BadRequestException('This order has no payment record to refund');
        }
        if (
          request.order.payment.status !== PaymentStatus.PAID &&
          request.order.payment.status !== PaymentStatus.REFUND_PENDING
        ) {
          throw new BadRequestException('Only a paid order can be refunded');
        }
        const calculatedAmount = request.items.reduce(
          (sum, item) => sum + item.orderItem.unitPrice * item.quantity,
          0,
        );
        refundAmount = dto.refundAmount ?? calculatedAmount;
        if (refundAmount > request.order.payment.amount) {
          throw new BadRequestException('Refund amount cannot exceed the amount paid');
        }
        refundReference = dto.refundReference.trim();
        await tx.payment.update({
          where: { id: request.order.payment.id },
          data: { status: PaymentStatus.REFUNDED, refundedAt: new Date() },
        });
      }

      const completedAt =
        dto.status === ReturnStatus.CLOSED || dto.status === ReturnStatus.REFUNDED
          ? new Date()
          : request.completedAt;
      const updated = await tx.returnRequest.update({
        where: { id: request.id },
        data: {
          status: dto.status,
          approvedAt: dto.status === ReturnStatus.APPROVED ? new Date() : request.approvedAt,
          completedAt,
          restockedAt,
          refundAmount,
          refundReference,
        },
        include: { items: { include: { orderItem: true } } },
      });

      const nextOrderStatus = this.nextOrderStatus(request, dto.status);
      if (nextOrderStatus && nextOrderStatus !== request.order.status) {
        await tx.order.update({
          where: { id: request.order.id },
          data: { status: nextOrderStatus },
        });
        await tx.orderStatusHistory.create({
          data: {
            orderId: request.order.id,
            fromStatus: request.order.status,
            toStatus: nextOrderStatus,
            actorId,
            note: `Return ${dto.status.toLowerCase()}`,
          },
        });
      }

      await tx.notification.create({
        data: {
          userId: request.userId,
          type:
            dto.status === ReturnStatus.REJECTED
              ? NotificationType.RETURN_REJECTED
              : NotificationType.RETURN_APPROVED,
          title: `Return ${dto.status.toLowerCase()}`,
          message: `Your return for order #${request.order.orderNumber} is now ${dto.status}.`,
          data: { orderId: request.order.id, returnId: request.id, status: dto.status },
        },
      });
      await tx.outboxEvent.create({
        data: {
          orderId: request.order.id,
          topic: 'return.status_changed',
          payload: { returnId: request.id, orderId: request.order.id, from: currentStatus, to: dto.status },
        },
      });
      if (actorId) {
        await tx.auditLog.create({
          data: {
            actorId,
            action: 'RETURN_STATUS_CHANGED',
            entityType: 'ReturnRequest',
            entityId: request.id,
            metadata: { from: currentStatus, to: dto.status },
          },
        });
      }

      return updated;
    });
  }

  private nextOrderStatus(
    request: {
      status: string;
      orderStatusBeforeRequest: string;
      order: { status: string };
    },
    nextStatus: ReturnStatus,
  ): OrderStatus | undefined {
    if (nextStatus === ReturnStatus.REJECTED) {
      return request.orderStatusBeforeRequest as OrderStatus;
    }
    if (nextStatus === ReturnStatus.RECEIVED) return OrderStatus.RETURNED;
    if (nextStatus === ReturnStatus.REFUNDED) return OrderStatus.REFUNDED;
    if (nextStatus === ReturnStatus.CLOSED && request.status === ReturnStatus.REJECTED) {
      return request.orderStatusBeforeRequest as OrderStatus;
    }
    return undefined;
  }
}
