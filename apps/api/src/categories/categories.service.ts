import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TtlCache } from '../common/cache/ttl-cache';

@Injectable()
export class CategoriesService {
  private readonly readCache = new TtlCache(32);

  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.readCache.getOrCreate('all', 120_000, async () => {
      const categories = await this.prisma.category.findMany({
        where: { active: true },
        include: {
          children: {
            where: { active: true },
          },
          _count: {
            select: { products: true },
          },
        },
        orderBy: { displayOrder: 'asc' },
      });

      return categories.map((cat) => ({
        ...cat,
        productCount: cat._count.products,
      }));
    });
  }

  async findBySlug(slug: string) {
    return this.readCache.getOrCreate(`slug:${slug}`, 120_000, async () => {
      const category = await this.prisma.category.findUnique({
        where: { slug },
        include: {
          children: true,
          parent: true,
          _count: {
            select: { products: true },
          },
        },
      });

      if (!category) {
        throw new NotFoundException(`Category with slug '${slug}' not found`);
      }

      return {
        ...category,
        productCount: category._count.products,
      };
    });
  }

  async create(data: { name: string; slug: string; image?: string; parentId?: string }) {
    const category = await this.prisma.category.create({
      data,
    });
    this.readCache.clear();
    return category;
  }

  async update(id: string, data: { name?: string; slug?: string; image?: string; active?: boolean }) {
    const category = await this.prisma.category.update({
      where: { id },
      data,
    });
    this.readCache.clear();
    return category;
  }

  async delete(id: string) {
    const category = await this.prisma.category.delete({
      where: { id },
    });
    this.readCache.clear();
    return category;
  }
}
