import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WishlistService {
  constructor(private readonly prisma: PrismaService) {}

  async getWishlist(userId: string) {
    let wishlist = await this.prisma.wishlist.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              include: {
                brand: true,
                category: true,
                images: { where: { isPrimary: true } },
                variants: {
                  where: { status: 'ACTIVE' },
                  include: { size: true, color: true },
                },
                reviews: {
                  select: { rating: true },
                },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!wishlist) {
      wishlist = await this.prisma.wishlist.create({
        data: { userId },
        include: {
          items: {
            include: {
              product: {
                include: {
                  brand: true,
                  category: true,
                  images: { where: { isPrimary: true } },
                  variants: {
                    where: { status: 'ACTIVE' },
                    include: { size: true, color: true },
                  },
                  reviews: {
                    select: { rating: true },
                  },
                },
              },
            },
          },
        },
      });
    }

    const formattedItems = wishlist.items.map((item) => {
      const reviewCount = item.product.reviews.length;
      const avgRating =
        reviewCount > 0
          ? Number(
              (
                item.product.reviews.reduce((acc, r) => acc + r.rating, 0) /
                reviewCount
              ).toFixed(1),
            )
          : 5.0;

      const { reviews: _reviews, ...restProduct } = item.product;
      return {
        ...item,
        product: {
          ...restProduct,
          avgRating,
          reviewCount,
        },
      };
    });

    return {
      ...wishlist,
      items: formattedItems,
    };
  }

  async toggleItem(userId: string, productId: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    let wishlist = await this.prisma.wishlist.findUnique({
      where: { userId },
    });

    if (!wishlist) {
      wishlist = await this.prisma.wishlist.create({ data: { userId } });
    }

    const existing = await this.prisma.wishlistItem.findUnique({
      where: {
        wishlistId_productId: {
          wishlistId: wishlist.id,
          productId,
        },
      },
    });

    let added = false;
    if (existing) {
      await this.prisma.wishlistItem.delete({
        where: { id: existing.id },
      });
      added = false;
    } else {
      await this.prisma.wishlistItem.create({
        data: {
          wishlistId: wishlist.id,
          productId,
        },
      });
      added = true;
    }

    return {
      added,
      message: added ? 'Added to wishlist' : 'Removed from wishlist',
      productId,
    };
  }

  async removeItem(userId: string, productId: string) {
    const wishlist = await this.prisma.wishlist.findUnique({
      where: { userId },
    });

    if (wishlist) {
      await this.prisma.wishlistItem.deleteMany({
        where: {
          wishlistId: wishlist.id,
          productId,
        },
      });
    }

    return { success: true };
  }
}
