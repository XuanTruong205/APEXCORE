import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/review.dto';
import { OrderStatus } from '@apexcore/types';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateReviewDto) {
    const product = await this.prisma.product.findUnique({
      where: { id: dto.productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Check if user has purchased this product and order was delivered/completed
    const purchasedOrder = await this.prisma.order.findFirst({
      where: {
        userId,
        status: { in: [OrderStatus.DELIVERED, OrderStatus.COMPLETED] },
        items: {
          some: { productId: dto.productId },
        },
      },
    });

    const isVerifiedPurchase = !!purchasedOrder;

    const { images = [], ...reviewData } = dto;

    return this.prisma.review.create({
      data: {
        ...reviewData,
        userId,
        isVerifiedPurchase,
        status: 'APPROVED',
        images: {
          create: images.map((url) => ({ url })),
        },
      },
      include: {
        user: {
          select: { id: true, fullName: true, avatarUrl: true },
        },
        images: true,
      },
    });
  }

  async findByProduct(productId: string) {
    return this.prisma.review.findMany({
      where: {
        productId,
        status: 'APPROVED',
      },
      include: {
        user: {
          select: { id: true, fullName: true, avatarUrl: true },
        },
        images: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAllAdmin() {
    return this.prisma.review.findMany({
      include: {
        product: { select: { id: true, name: true, slug: true } },
        user: { select: { id: true, fullName: true, email: true } },
        images: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(reviewId: string, status: 'APPROVED' | 'HIDDEN') {
    const review = await this.prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) {
      throw new NotFoundException('Review not found');
    }

    return this.prisma.review.update({
      where: { id: reviewId },
      data: { status },
    });
  }

  async delete(reviewId: string) {
    return this.prisma.review.delete({
      where: { id: reviewId },
    });
  }
}
