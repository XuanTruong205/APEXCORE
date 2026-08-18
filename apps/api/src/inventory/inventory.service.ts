import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AdjustInventoryDto } from './dto/inventory.dto';
import {
  InventoryReservationStatus,
  InventoryTransactionType,
  Prisma,
  ProductStatus,
} from '@prisma/client';

export interface InventoryLine {
  variantId: string;
  quantity: number;
}

@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  async reserve(
    tx: Prisma.TransactionClient,
    orderId: string,
    lines: InventoryLine[],
    expiresAt: Date,
  ): Promise<{ reserved: number }> {
    let reserved = 0;

    for (const line of lines) {
      if (!Number.isSafeInteger(line.quantity) || line.quantity < 1) {
        throw new BadRequestException('Reservation quantity must be a positive integer');
      }

      const existing = await tx.inventoryReservation.findUnique({
        where: { orderId_variantId: { orderId, variantId: line.variantId } },
      });
      if (existing) {
        if (
          existing.status === InventoryReservationStatus.ACTIVE &&
          existing.quantity === line.quantity
        ) {
          continue;
        }
        throw new BadRequestException('Conflicting inventory reservation already exists');
      }

      const variant = await tx.productVariant.findUnique({
        where: { id: line.variantId },
      });
      if (!variant || variant.status === ProductStatus.ARCHIVED || variant.status === ProductStatus.DRAFT) {
        throw new NotFoundException('Product variant is unavailable');
      }

      const availableBefore = variant.stock - variant.reservedStock;
      if (availableBefore < line.quantity) {
        throw new BadRequestException(
          `Insufficient stock for '${variant.sku}'. Only ${availableBefore} available.`,
        );
      }

      await tx.productVariant.update({
        where: { id: variant.id },
        data: { reservedStock: { increment: line.quantity } },
      });
      await tx.inventoryReservation.create({
        data: {
          orderId,
          variantId: variant.id,
          quantity: line.quantity,
          expiresAt,
        },
      });
      await tx.inventoryTransaction.create({
        data: {
          variantId: variant.id,
          type: InventoryTransactionType.RESERVE,
          quantity: -line.quantity,
          beforeQuantity: availableBefore,
          afterQuantity: availableBefore - line.quantity,
          referenceType: 'ORDER_RESERVATION',
          referenceId: orderId,
          note: 'Inventory reserved for checkout',
        },
      });
      reserved += line.quantity;
    }

    return { reserved };
  }

  async commit(
    tx: Prisma.TransactionClient,
    orderId: string,
  ): Promise<{ committed: number }> {
    const reservations = await tx.inventoryReservation.findMany({
      where: { orderId, status: InventoryReservationStatus.ACTIVE },
      include: { variant: true },
    });
    let committed = 0;

    for (const reservation of reservations) {
      if (
        reservation.variant.stock < reservation.quantity ||
        reservation.variant.reservedStock < reservation.quantity
      ) {
        throw new BadRequestException(
          `Inventory reservation for '${reservation.variant.sku}' is inconsistent`,
        );
      }

      const stockAfter = reservation.variant.stock - reservation.quantity;
      await tx.productVariant.update({
        where: { id: reservation.variantId },
        data: {
          stock: { decrement: reservation.quantity },
          reservedStock: { decrement: reservation.quantity },
          status: stockAfter === 0 ? ProductStatus.OUT_OF_STOCK : ProductStatus.ACTIVE,
        },
      });
      await tx.inventoryReservation.update({
        where: { id: reservation.id },
        data: { status: InventoryReservationStatus.COMMITTED, committedAt: new Date() },
      });
      await tx.inventoryTransaction.create({
        data: {
          variantId: reservation.variantId,
          type: InventoryTransactionType.ORDER,
          quantity: -reservation.quantity,
          beforeQuantity: reservation.variant.stock,
          afterQuantity: stockAfter,
          referenceType: 'ORDER',
          referenceId: orderId,
          note: 'Reserved inventory committed to order',
        },
      });
      committed += reservation.quantity;
    }

    return { committed };
  }

  async release(
    tx: Prisma.TransactionClient,
    orderId: string,
    expired = false,
  ): Promise<{ released: number }> {
    const reservations = await tx.inventoryReservation.findMany({
      where: { orderId, status: InventoryReservationStatus.ACTIVE },
      include: { variant: true },
    });
    let released = 0;

    for (const reservation of reservations) {
      if (reservation.variant.reservedStock < reservation.quantity) {
        throw new BadRequestException(
          `Inventory reservation for '${reservation.variant.sku}' is inconsistent`,
        );
      }
      const availableBefore = reservation.variant.stock - reservation.variant.reservedStock;
      await tx.productVariant.update({
        where: { id: reservation.variantId },
        data: { reservedStock: { decrement: reservation.quantity } },
      });
      await tx.inventoryReservation.update({
        where: { id: reservation.id },
        data: {
          status: expired
            ? InventoryReservationStatus.EXPIRED
            : InventoryReservationStatus.RELEASED,
          releasedAt: new Date(),
        },
      });
      await tx.inventoryTransaction.create({
        data: {
          variantId: reservation.variantId,
          type: InventoryTransactionType.RELEASE,
          quantity: reservation.quantity,
          beforeQuantity: availableBefore,
          afterQuantity: availableBefore + reservation.quantity,
          referenceType: expired ? 'ORDER_RESERVATION_EXPIRED' : 'ORDER_RESERVATION_RELEASED',
          referenceId: orderId,
          note: expired ? 'Expired checkout reservation released' : 'Order reservation released',
        },
      });
      released += reservation.quantity;
    }

    return { released };
  }

  async restoreCommitted(
    tx: Prisma.TransactionClient,
    orderId: string,
  ): Promise<{ restored: number }> {
    const reservations = await tx.inventoryReservation.findMany({
      where: { orderId, status: InventoryReservationStatus.COMMITTED },
      include: { variant: true },
    });
    let restored = 0;

    for (const reservation of reservations) {
      await tx.productVariant.update({
        where: { id: reservation.variantId },
        data: { stock: { increment: reservation.quantity }, status: ProductStatus.ACTIVE },
      });
      await tx.inventoryReservation.update({
        where: { id: reservation.id },
        data: { status: InventoryReservationStatus.RELEASED, releasedAt: new Date() },
      });
      await tx.inventoryTransaction.create({
        data: {
          variantId: reservation.variantId,
          type: InventoryTransactionType.CANCEL,
          quantity: reservation.quantity,
          beforeQuantity: reservation.variant.stock,
          afterQuantity: reservation.variant.stock + reservation.quantity,
          referenceType: 'ORDER_CANCEL',
          referenceId: orderId,
          note: 'Committed inventory restored after order cancellation',
        },
      });
      restored += reservation.quantity;
    }

    return { restored };
  }

  async restock(
    tx: Prisma.TransactionClient,
    referenceId: string,
    lines: InventoryLine[],
  ): Promise<{ restocked: number }> {
    let restocked = 0;
    for (const line of lines) {
      const variant = await tx.productVariant.findUnique({ where: { id: line.variantId } });
      if (!variant) continue;
      await tx.productVariant.update({
        where: { id: variant.id },
        data: { stock: { increment: line.quantity }, status: ProductStatus.ACTIVE },
      });
      await tx.inventoryTransaction.create({
        data: {
          variantId: variant.id,
          type: InventoryTransactionType.RETURN,
          quantity: line.quantity,
          beforeQuantity: variant.stock,
          afterQuantity: variant.stock + line.quantity,
          referenceType: 'RETURN_RESTOCK',
          referenceId,
          note: 'Inspected return restored to sellable stock',
        },
      });
      restocked += line.quantity;
    }
    return { restocked };
  }

  async findAll(page = 1, limit = 20, lowStockThreshold = 5, search?: string) {
    const skip = (page - 1) * limit;

    const where: any = {};
    if (search) {
      where.OR = [
        { sku: { contains: search, mode: 'insensitive' } },
        { product: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [total, variants, lowStockCount] = await Promise.all([
      this.prisma.productVariant.count({ where }),
      this.prisma.productVariant.findMany({
        where,
        skip,
        take: limit,
        include: {
          color: true,
          size: true,
          product: {
            include: { brand: true, category: true },
          },
        },
        orderBy: [{ stock: 'asc' }, { updatedAt: 'desc' }],
      }),
      this.prisma.productVariant.count({
        where: { stock: { lte: lowStockThreshold } },
      }),
    ]);

    const formattedVariants = variants.map((v) => ({
      ...v,
      availableStock: v.stock - v.reservedStock,
      isLowStock: v.stock <= lowStockThreshold,
      stockStatus:
        v.stock === 0
          ? 'OUT_OF_STOCK'
          : v.stock <= lowStockThreshold
            ? 'LOW_STOCK'
            : 'IN_STOCK',
    }));

    return {
      data: formattedVariants,
      lowStockCount,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async adjustStock(dto: AdjustInventoryDto) {
    if (
      dto.type !== InventoryTransactionType.ADJUSTMENT &&
      dto.type !== InventoryTransactionType.IMPORT
    ) {
      throw new BadRequestException('Manual stock changes must be IMPORT or ADJUSTMENT');
    }
    return this.prisma.$transaction(async (tx) => {
      const variant = await tx.productVariant.findUnique({
        where: { id: dto.variantId },
      });

      if (!variant) {
        throw new NotFoundException('Variant not found');
      }

      const beforeQuantity = variant.stock;
      const afterQuantity = beforeQuantity + dto.adjustment;

      if (afterQuantity < 0) {
        throw new BadRequestException(
          `Adjustment of ${dto.adjustment} would result in negative stock (${afterQuantity})`,
        );
      }

      const updatedVariant = await tx.productVariant.update({
        where: { id: dto.variantId },
        data: {
          stock: afterQuantity,
          status: afterQuantity === 0 ? 'OUT_OF_STOCK' : 'ACTIVE',
        },
        include: {
          color: true,
          size: true,
          product: true,
        },
      });

      await tx.inventoryTransaction.create({
        data: {
          variantId: dto.variantId,
          type: dto.type,
          quantity: dto.adjustment,
          beforeQuantity,
          afterQuantity,
          note: dto.note || `Manual inventory adjustment by admin`,
        },
      });

      return updatedVariant;
    });
  }

  async getTransactions(variantId?: string, limit = 50) {
    return this.prisma.inventoryTransaction.findMany({
      where: variantId ? { variantId } : {},
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        variant: {
          include: {
            color: true,
            size: true,
            product: { select: { name: true, slug: true } },
          },
        },
      },
    });
  }
}
