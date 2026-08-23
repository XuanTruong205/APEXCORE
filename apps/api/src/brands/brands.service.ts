import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TtlCache } from '../common/cache/ttl-cache';

@Injectable()
export class BrandsService {
  private readonly readCache = new TtlCache(32);

  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.readCache.getOrCreate('all', 120_000, async () => {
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
    });
  }

  async findBySlug(slug: string) {
    return this.readCache.getOrCreate(`slug:${slug}`, 120_000, async () => {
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
    });
  }

  async create(data: { name: string; slug: string; logo?: string; description?: string }) {
    const brand = await this.prisma.brand.create({
      data,
    });
    this.readCache.clear();
    return brand;
  }

  async update(
    id: string,
    data: { name?: string; slug?: string; logo?: string; description?: string; active?: boolean },
  ) {
    const brand = await this.prisma.brand.update({
      where: { id },
      data,
    });
    this.readCache.clear();
    return brand;
  }

  async delete(id: string) {
    const brand = await this.prisma.brand.delete({
      where: { id },
    });
    this.readCache.clear();
    return brand;
  }
}
