import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AddToCartDto, UpdateCartItemDto } from './dto/cart.dto';
import { ProductStatus } from '@prisma/client';

@Injectable()
export class CartsService {
  constructor(private readonly prisma: PrismaService) {}

  async getCart(userId: string) {
    let cart = await this.prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            variant: {
              include: {
                color: true,
                size: true,
                product: {
                  include: {
                    brand: true,
                    images: { where: { isPrimary: true } },
                  },
                },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!cart) {
      cart = await this.prisma.cart.create({
        data: { userId },
        include: {
          items: {
            include: {
              variant: {
                include: {
                  color: true,
                  size: true,
                  product: {
                    include: {
                      brand: true,
                      images: { where: { isPrimary: true } },
                    },
                  },
                },
              },
            },
          },
        },
      });
    }

    const availableItems = cart.items.filter((item) => (
      item.variant.status === ProductStatus.ACTIVE
      && item.variant.product.status === ProductStatus.ACTIVE
      && item.variant.stock - item.variant.reservedStock > 0
    ));
    const unavailableItemIds = cart.items
      .filter((item) => !availableItems.includes(item))
      .map((item) => item.id);

    if (unavailableItemIds.length > 0) {
      await this.prisma.cartItem.deleteMany({
        where: { id: { in: unavailableItemIds } },
      });
    }

    // Compute subtotal dynamically from lines that can still be purchased.
    let subtotal = 0;
    let itemCount = 0;

    availableItems.forEach((item) => {
      const price = item.variant.priceOverride ?? item.variant.product.salePrice ?? item.variant.product.basePrice;
      subtotal += price * item.quantity;
      itemCount += item.quantity;
    });

    return {
      ...cart,
      items: availableItems,
      subtotal,
      itemCount,
    };
  }

  async addItem(userId: string, dto: AddToCartDto) {
    // 1. Verify variant
    const variant = await this.prisma.productVariant.findUnique({
      where: { id: dto.variantId },
      include: { product: true },
    });

    if (!variant || variant.status !== ProductStatus.ACTIVE || variant.product.status !== ProductStatus.ACTIVE) {
      throw new NotFoundException('Selected product variant is inactive or unavailable');
    }

    const availableStock = variant.stock - variant.reservedStock;
    if (availableStock <= 0) {
      throw new BadRequestException('Product variant is currently out of stock');
    }

    // 2. Ensure cart exists
    let cart = await this.prisma.cart.findUnique({ where: { userId } });
    if (!cart) {
      cart = await this.prisma.cart.create({ data: { userId } });
    }

    // 3. Check if already in cart
    const existingItem = await this.prisma.cartItem.findUnique({
      where: {
        cartId_variantId: {
          cartId: cart.id,
          variantId: dto.variantId,
        },
      },
    });

    const newQuantity = (existingItem?.quantity || 0) + dto.quantity;
    if (newQuantity > availableStock) {
      throw new BadRequestException(
        `Cannot add ${dto.quantity} items. Only ${availableStock} units available in stock (${existingItem?.quantity || 0} already in your cart).`,
      );
    }

    if (existingItem) {
      await this.prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQuantity },
      });
    } else {
      await this.prisma.cartItem.create({
        data: {
          cartId: cart.id,
          variantId: dto.variantId,
          quantity: dto.quantity,
        },
      });
    }

    return this.getCart(userId);
  }

  async updateItemQuantity(userId: string, cartItemId: string, dto: UpdateCartItemDto) {
    const item = await this.prisma.cartItem.findUnique({
      where: { id: cartItemId },
      include: {
        cart: true,
        variant: { include: { product: true } },
      },
    });

    if (!item || item.cart.userId !== userId) {
      throw new NotFoundException('Cart item not found');
    }

    if (
      item.variant.status !== ProductStatus.ACTIVE
      || item.variant.product.status !== ProductStatus.ACTIVE
    ) {
      throw new NotFoundException('Selected product variant is inactive or unavailable');
    }

    const availableStock = item.variant.stock - item.variant.reservedStock;
    if (dto.quantity > availableStock) {
      throw new BadRequestException(`Only ${availableStock} units available in stock`);
    }

    await this.prisma.cartItem.update({
      where: { id: cartItemId },
      data: { quantity: dto.quantity },
    });

    return this.getCart(userId);
  }

  async removeItem(userId: string, cartItemId: string) {
    const item = await this.prisma.cartItem.findUnique({
      where: { id: cartItemId },
      include: { cart: true },
    });

    if (!item || item.cart.userId !== userId) {
      throw new NotFoundException('Cart item not found');
    }

    await this.prisma.cartItem.delete({
      where: { id: cartItemId },
    });

    return this.getCart(userId);
  }

  async clearCart(userId: string) {
    const cart = await this.prisma.cart.findUnique({ where: { userId } });
    if (cart) {
      await this.prisma.cartItem.deleteMany({
        where: { cartId: cart.id },
      });
    }
    return this.getCart(userId);
  }
}
