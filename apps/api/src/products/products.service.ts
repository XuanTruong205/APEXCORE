import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ProductFilterDto } from './dto/product-filter.dto';
import { CreateProductDto, UpdateProductDto } from './dto/create-product.dto';
import { Prisma, ProductStatus } from '@prisma/client';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAllForAdmin(status?: ProductStatus) {
    if (status && !Object.values(ProductStatus).includes(status)) {
      throw new BadRequestException('Trạng thái sản phẩm không hợp lệ');
    }

    const products = await this.prisma.product.findMany({
      where: status ? { status } : undefined,
      orderBy: { updatedAt: 'desc' },
      include: {
        brand: true,
        category: true,
        images: { orderBy: { displayOrder: 'asc' } },
        variants: { include: { color: true, size: true } },
        reviews: { where: { status: 'APPROVED' }, select: { rating: true } },
      },
    });

    return products.map((product) => {
      const reviewCount = product.reviews.length;
      const avgRating = reviewCount
        ? Number((product.reviews.reduce((total, review) => total + review.rating, 0) / reviewCount).toFixed(1))
        : 0;
      const { reviews, ...rest } = product;
      return { ...rest, avgRating, reviewCount };
    });
  }

  async findAll(filters: ProductFilterDto) {
    const {
      page = 1,
      limit = 20,
      search,
      category,
      brand,
      sport,
      gender,
      size,
      color,
      minPrice,
      maxPrice,
      rating,
      isFeatured,
      isNew,
      inStockOnly,
      sort = 'newest',
    } = filters;

    const skip = (page - 1) * limit;

    const where: Prisma.ProductWhereInput = {
      status: ProductStatus.ACTIVE,
    };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { brand: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    if (category) {
      where.category = {
        OR: [{ slug: category }, { parent: { slug: category } }],
      };
    }

    if (brand) {
      where.brand = { slug: brand };
    }

    if (sport) {
      where.sport = sport;
    }

    if (gender) {
      where.gender = gender;
    }

    if (isFeatured !== undefined) {
      where.isFeatured = isFeatured;
    }

    if (isNew !== undefined) {
      where.isNew = isNew;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.basePrice = {};
      if (minPrice !== undefined) where.basePrice.gte = minPrice;
      if (maxPrice !== undefined) where.basePrice.lte = maxPrice;
    }

    // Filter by variant attributes (size, color, inStock)
    if (size || color || inStockOnly) {
      where.variants = {
        some: {
          status: ProductStatus.ACTIVE,
          ...(size ? { size: { code: size } } : {}),
          ...(color ? { color: { code: color } } : {}),
          ...(inStockOnly ? { stock: { gt: 0 } } : {}),
        },
      };
    }

    // Determine orderBy
    let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: 'desc' };
    if (sort === 'price_asc') {
      orderBy = { basePrice: 'asc' };
    } else if (sort === 'price_desc') {
      orderBy = { basePrice: 'desc' };
    } else if (sort === 'popular') {
      orderBy = { isFeatured: 'desc' };
    }

    const [total, products] = await Promise.all([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          brand: true,
          category: true,
          images: {
            orderBy: { displayOrder: 'asc' },
          },
          variants: {
            where: { status: ProductStatus.ACTIVE },
            include: {
              color: true,
              size: true,
            },
          },
          reviews: {
            where: { status: 'APPROVED' },
            select: { rating: true },
          },
        },
      }),
    ]);

    // Format products with rating averages
    const formattedProducts = products.map((p) => {
      const reviewCount = p.reviews.length;
      const avgRating =
        reviewCount > 0
          ? Number((p.reviews.reduce((acc, r) => acc + r.rating, 0) / reviewCount).toFixed(1))
          : 5.0;

      // Clean up reviews from return object to keep payload lightweight
      const { reviews, ...rest } = p;
      return {
        ...rest,
        avgRating,
        reviewCount,
      };
    });

    // If sorting by rating, do in-memory sort
    if (sort === 'rating') {
      formattedProducts.sort((a, b) => b.avgRating - a.avgRating);
    }

    const totalPages = Math.ceil(total / limit);

    return {
      data: formattedProducts,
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

  async findBySlug(slug: string) {
    const product = await this.prisma.product.findUnique({
      where: { slug, status: ProductStatus.ACTIVE },
      include: {
        brand: true,
        category: {
          include: { parent: true },
        },
        images: {
          orderBy: { displayOrder: 'asc' },
        },
        variants: {
          where: { status: ProductStatus.ACTIVE },
          include: {
            color: true,
            size: true,
          },
          orderBy: [{ colorId: 'asc' }, { size: { displayOrder: 'asc' } }],
        },
        reviews: {
          where: { status: 'APPROVED' },
          include: {
            user: {
              select: { id: true, fullName: true, avatarUrl: true },
            },
            images: true,
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!product) {
      throw new NotFoundException(`Product with slug '${slug}' not found`);
    }

    // Calculate rating breakdown
    const totalReviews = product.reviews.length;
    const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let ratingSum = 0;

    product.reviews.forEach((r) => {
      ratingSum += r.rating;
      if (r.rating in breakdown) {
        breakdown[r.rating as keyof typeof breakdown]++;
      }
    });

    const avgRating = totalReviews > 0 ? Number((ratingSum / totalReviews).toFixed(1)) : 5.0;

    const percentages = {
      5: totalReviews > 0 ? Math.round((breakdown[5] / totalReviews) * 100) : 0,
      4: totalReviews > 0 ? Math.round((breakdown[4] / totalReviews) * 100) : 0,
      3: totalReviews > 0 ? Math.round((breakdown[3] / totalReviews) * 100) : 0,
      2: totalReviews > 0 ? Math.round((breakdown[2] / totalReviews) * 100) : 0,
      1: totalReviews > 0 ? Math.round((breakdown[1] / totalReviews) * 100) : 0,
    };

    return {
      ...product,
      avgRating,
      reviewCount: totalReviews,
      ratingSummary: {
        avgRating,
        totalReviews,
        breakdown,
        percentages,
      },
    };
  }

  async findRelated(slug: string, limit = 4) {
    const current = await this.prisma.product.findUnique({
      where: { slug },
      select: { id: true, categoryId: true, brandId: true, sport: true },
    });

    if (!current) {
      return [];
    }

    const related = await this.prisma.product.findMany({
      where: {
        id: { not: current.id },
        status: ProductStatus.ACTIVE,
        OR: [
          { categoryId: current.categoryId },
          { brandId: current.brandId },
          { sport: current.sport },
        ],
      },
      take: limit,
      include: {
        brand: true,
        category: true,
        images: {
          orderBy: { displayOrder: 'asc' },
        },
        variants: {
          where: { status: ProductStatus.ACTIVE },
          include: { color: true, size: true },
        },
        reviews: {
          select: { rating: true },
        },
      },
    });

    return related.map((p) => {
      const reviewCount = p.reviews.length;
      const avgRating =
        reviewCount > 0
          ? Number((p.reviews.reduce((acc, r) => acc + r.rating, 0) / reviewCount).toFixed(1))
          : 5.0;
      const { reviews, ...rest } = p;
      return {
        ...rest,
        avgRating,
        reviewCount,
      };
    });
  }

  async getFacets() {
    const [brands, categories, colors, sizes] = await Promise.all([
      this.prisma.brand.findMany({ where: { active: true } }),
      this.prisma.category.findMany({ where: { active: true } }),
      this.prisma.color.findMany(),
      this.prisma.size.findMany({ orderBy: { displayOrder: 'asc' } }),
    ]);

    return {
      brands,
      categories,
      colors,
      sizes,
    };
  }

  async create(dto: CreateProductDto) {
    const existing = await this.prisma.product.findUnique({
      where: { slug: dto.slug },
    });

    if (existing) {
      throw new ConflictException(`Product with slug '${dto.slug}' already exists`);
    }

    const { images = [], variants = [], ...productData } = dto;
    this.assertImagePrimarySelection(images);

    return this.prisma.product.create({
      data: {
        ...productData,
        images: {
          create: images.map((img, idx) => ({
            url: img.url,
            altText: img.altText,
            isPrimary: img.isPrimary ?? idx === 0,
            displayOrder: img.displayOrder ?? idx,
          })),
        },
        variants: {
          create: variants.map((v) => ({
            colorId: v.colorId,
            sizeId: v.sizeId,
            sku: v.sku,
            priceOverride: v.priceOverride,
            stock: v.stock,
            status: v.stock > 0 ? ProductStatus.ACTIVE : ProductStatus.OUT_OF_STOCK,
          })),
        },
      },
      include: {
        images: true,
        variants: {
          include: { color: true, size: true },
        },
      },
    });
  }

  async update(id: string, dto: UpdateProductDto) {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const { images, variants, ...productData } = dto;
    if (images) this.assertImagePrimarySelection(images);

    return this.prisma.$transaction(async (tx) => {
      if (productData.status === ProductStatus.ACTIVE) {
        await tx.productVariant.updateMany({
          where: {
            productId: id,
            stock: { gt: 0 },
            status: { not: ProductStatus.ARCHIVED },
          },
          data: { status: ProductStatus.ACTIVE },
        });
        await tx.productVariant.updateMany({
          where: {
            productId: id,
            stock: { lte: 0 },
            status: { not: ProductStatus.ARCHIVED },
          },
          data: { status: ProductStatus.OUT_OF_STOCK },
        });
      } else if (productData.status === ProductStatus.DRAFT) {
        await tx.productVariant.updateMany({
          where: { productId: id, status: { not: ProductStatus.ARCHIVED } },
          data: { status: ProductStatus.DRAFT },
        });
      } else if (productData.status === ProductStatus.ARCHIVED) {
        await tx.productVariant.updateMany({
          where: { productId: id },
          data: { status: ProductStatus.ARCHIVED },
        });
      } else if (productData.status === ProductStatus.OUT_OF_STOCK) {
        await tx.productVariant.updateMany({
          where: { productId: id, status: { not: ProductStatus.ARCHIVED } },
          data: { status: ProductStatus.OUT_OF_STOCK },
        });
      }

      if (variants) {
        for (const variant of variants) {
          const existingVariant = await tx.productVariant.findUnique({
            where: {
              productId_colorId_sizeId: {
                productId: id,
                colorId: variant.colorId,
                sizeId: variant.sizeId,
              },
            },
          });

          if (existingVariant) {
            if (variant.stock !== existingVariant.stock) {
              throw new BadRequestException(
                'Existing variant stock must be changed through the inventory adjustment endpoint',
              );
            }
            await tx.productVariant.update({
              where: { id: existingVariant.id },
              data: {
                sku: variant.sku,
                ...(variant.priceOverride !== undefined
                  ? { priceOverride: variant.priceOverride }
                  : {}),
              },
            });
          } else {
            await tx.productVariant.create({
              data: {
                productId: id,
                colorId: variant.colorId,
                sizeId: variant.sizeId,
                sku: variant.sku,
                priceOverride: variant.priceOverride,
                stock: variant.stock,
                status: variant.stock > 0 ? ProductStatus.ACTIVE : ProductStatus.OUT_OF_STOCK,
              },
            });
          }
        }
      }

      return tx.product.update({
        where: { id },
        data: {
          ...productData,
          ...(images
            ? {
                images: {
                  deleteMany: {},
                  create: images.map((image, index) => ({
                    url: image.url,
                    altText: image.altText,
                    isPrimary: image.isPrimary ?? index === 0,
                    displayOrder: image.displayOrder ?? index,
                  })),
                },
              }
            : {}),
        },
        include: {
          images: { orderBy: { displayOrder: 'asc' } },
          variants: { include: { color: true, size: true } },
        },
      });
    });
  }

  async delete(id: string) {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.productVariant.updateMany({
        where: { productId: id },
        data: { status: ProductStatus.ARCHIVED },
      });
      return tx.product.update({
        where: { id },
        data: { status: ProductStatus.ARCHIVED },
      });
    });
  }

  private assertImagePrimarySelection(images: Array<{ isPrimary?: boolean }>) {
    if (images.filter((image) => image.isPrimary).length > 1) {
      throw new BadRequestException('A product can only have one primary image');
    }
  }
}
