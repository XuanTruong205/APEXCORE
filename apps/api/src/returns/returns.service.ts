import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReturnRequestDto, UpdateReturnStatusDto } from './dto/return.dto';
import { OrderStatus, ReturnStatus, InventoryTransactionType, PaymentStatus } from '@apexcore/types';

@Injectable()
export class ReturnsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateReturnRequestDto) {
    const order = await this.prisma.order.findUnique({
      where: { id: dto.orderId },
      include: { items: true, returnRequest: true },
    });

    if (!order || order.userId !== userId) {
      throw new NotFoundException('Order not found or unauthorized');
    }

    if (order.status !== OrderStatus.DELIVERED && order.status !== OrderStatus.COMPLETED) {
      throw new BadRequestException('Returns can only be requested for delivered or completed orders');
    }

    if (order.returnRequest) {
      throw new BadRequestException('A return request has already been submitted for this order');
    }

    return this.prisma.returnRequest.create({
      data: {
        orderId: dto.orderId,
        userId,
        reason: dto.reason,
        description: dto.description,
        status: ReturnStatus.REQUESTED,
        items: {
          create: order.items.map((item) => ({
            orderItemId: item.id,
            quantity: item.quantity,
            reason: dto.reason,
          })),
        },
      },
      include: { items: true },
    });
  }

  async getUserReturns(userId: string) {
    return this.prisma.returnRequest.findMany({
      where: { userId },
      include: {
        order: {
          include: { items: true },
        },
      },
      orderBy: { requestedAt: 'desc' },
    });
  }

  async findAllAdmin() {
    return this.prisma.returnRequest.findMany({
      include: {
        order: {
          include: { items: true, payment: true },
        },
        user: {
          select: { id: true, fullName: true, email: true, phone: true },
        },
      },
      orderBy: { requestedAt: 'desc' },
    });
  }

  async updateStatus(returnId: string, dto: UpdateReturnStatusDto) {
    return this.prisma.$transaction(async (tx) => {
      const ret = await tx.returnRequest.findUnique({
        where: { id: returnId },
        include: { order: { include: { items: true, payment: true } } },
      });

      if (!ret) {
        throw new NotFoundException('Return request not found');
      }

      const updated = await tx.returnRequest.update({
        where: { id: returnId },
        data: {
          status: dto.status,
          approvedAt: dto.status === ReturnStatus.APPROVED ? new Date() : ret.approvedAt,
          completedAt: dto.status === ReturnStatus.CLOSED || dto.status === ReturnStatus.REFUNDED ? new Date() : ret.completedAt,
        },
      });

      // If items received back, restore inventory
      if (dto.status === ReturnStatus.RECEIVED) {
        for (const item of ret.order.items) {
          const variant = await tx.productVariant.findUnique({ where: { id: item.variantId } });
          if (variant) {
            const beforeQty = variant.stock;
            const afterQty = beforeQty + item.quantity;
            await tx.productVariant.update({
              where: { id: variant.id },
              data: { stock: afterQty },
            });
            await tx.inventoryTransaction.create({
              data: {
                variantId: variant.id,
                type: InventoryTransactionType.RETURN,
                quantity: item.quantity,
                beforeQuantity: beforeQty,
                afterQuantity: afterQty,
                referenceType: 'RETURN_RESTOCK',
                referenceId: ret.id,
                note: `Stock restored from return #${ret.id}`,
              },
            });
          }
        }
      }

      // If refunded, update payment status
      if (dto.status === ReturnStatus.REFUNDED && ret.order.payment) {
        await tx.payment.update({
          where: { id: ret.order.payment.id },
          data: { status: PaymentStatus.REFUNDED, refundedAt: new Date() },
        });
        await tx.order.update({
          where: { id: ret.order.id },
          data: { status: OrderStatus.REFUNDED },
        });
      }

      return updated;
    });
  }
}
