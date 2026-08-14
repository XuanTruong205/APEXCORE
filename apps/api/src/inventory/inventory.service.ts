import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AdjustInventoryDto } from './dto/inventory.dto';

@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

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
