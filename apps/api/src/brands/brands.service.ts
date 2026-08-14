import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BrandsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const brands = await this.prisma.brand.findMany({
      where: { active: true },
      include: {
        _count: {
          select: { products: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    return brands.map((b) => ({
      ...b,
      productCount: b._count.products,
    }));
  }

  async findBySlug(slug: string) {
    const brand = await this.prisma.brand.findUnique({
      where: { slug },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    if (!brand) {
      throw new NotFoundException(`Brand with slug '${slug}' not found`);
    }

    return {
      ...brand,
      productCount: brand._count.products,
    };
  }

  async create(data: { name: string; slug: string; logo?: string; description?: string }) {
    return this.prisma.brand.create({
      data,
    });
  }

  async update(
    id: string,
    data: { name?: string; slug?: string; logo?: string; description?: string; active?: boolean },
  ) {
    return this.prisma.brand.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return this.prisma.brand.delete({
      where: { id },
    });
  }
}
