import { BadGatewayException, Injectable } from '@nestjs/common';
import { Gender, ProductStatus, SportCategory } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const DUMMYJSON_BASE_URL = 'https://dummyjson.com/products';
const DUMMYJSON_CATEGORIES = ['sports-accessories', 'mens-shoes', 'womens-shoes'] as const;
const IMPORT_SIZE_CODE = 'DUMMYJSON-ONE-SIZE';
const IMPORT_COLOR_CODE = 'DUMMYJSON-DEFAULT';

type DummyJsonProduct = {
  id: number;
  title: string;
  description?: string;
  category: string;
  price: number;
  discountPercentage?: number;
  stock?: number;
  brand?: string;
  thumbnail?: string;
  images?: string[];
  rating?: number;
};

type DummyJsonList = { products: DummyJsonProduct[] };

function toSlug(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'san-pham';
}

function importMetadata(product: DummyJsonProduct) {
  const bySource: Record<string, { name: string; slug: string; sport: SportCategory; gender: Gender }> = {
    'sports-accessories': { name: 'Phụ kiện thể thao mẫu', slug: 'dummyjson-phu-kien-the-thao', sport: SportCategory.ACCESSORIES, gender: Gender.UNISEX },
    'mens-shoes': { name: 'Giày nam mẫu', slug: 'dummyjson-giay-nam', sport: SportCategory.LIFESTYLE, gender: Gender.MEN },
    'womens-shoes': { name: 'Giày nữ mẫu', slug: 'dummyjson-giay-nu', sport: SportCategory.LIFESTYLE, gender: Gender.WOMEN },
  };
  return bySource[product.category] ?? bySource['sports-accessories'];
}

function estimatedVnd(price: number) {
  return Math.max(0, Math.round((Number(price) || 0) * 25_000 / 1_000) * 1_000);
}

@Injectable()
export class CatalogImportService {
  constructor(private readonly prisma: PrismaService) {}

  async previewDummyJsonProducts() {
    const responses = await Promise.all(
      DUMMYJSON_CATEGORIES.map((category) => this.fetchJson<DummyJsonList>(`${DUMMYJSON_BASE_URL}/category/${category}`)),
    );

    return responses
      .flatMap((response) => response.products)
      .filter((product, index, products) => products.findIndex((item) => item.id === product.id) === index)
      .map((product) => ({
        id: product.id,
        name: product.title,
        brand: product.brand || 'DummyJSON',
        category: importMetadata(product).name,
        sourceCategory: product.category,
        image: product.thumbnail || product.images?.[0] || null,
        priceUsd: product.price,
        estimatedPriceVnd: estimatedVnd(product.price),
        stock: product.stock ?? 0,
        rating: product.rating ?? null,
      }));
  }

  async importDummyJsonProducts(ids: number[]) {
    const products = await Promise.all(
      [...new Set(ids)].map((id) => this.fetchJson<DummyJsonProduct>(`${DUMMYJSON_BASE_URL}/${id}`)),
    );
    const results = await Promise.all(products.map((product) => this.importProduct(product)));
    return {
      imported: results.filter((result) => result.imported).length,
      skipped: results.filter((result) => !result.imported).length,
      products: results,
    };
  }

  private async importProduct(product: DummyJsonProduct) {
    const slug = `dummyjson-${product.id}-${toSlug(product.title).slice(0, 70)}`;
    const existing = await this.prisma.product.findUnique({ where: { slug }, select: { name: true } });
    if (existing) return { id: product.id, name: existing.name, imported: false };

    const metadata = importMetadata(product);
    const brandName = product.brand?.trim() || 'DummyJSON';
    const brandSlug = `dummyjson-${toSlug(brandName).slice(0, 70)}`;
    const images = [...new Set([product.thumbnail, ...(product.images || [])].filter(Boolean))] as string[];
    const basePrice = estimatedVnd(product.price);
    const discount = Math.max(0, Math.min(99, Number(product.discountPercentage) || 0));
    const salePrice = discount > 0 ? Math.round(basePrice * (1 - discount / 100) / 1_000) * 1_000 : undefined;

    const created = await this.prisma.$transaction(async (tx) => {
      const [category, brand, color, size] = await Promise.all([
        tx.category.upsert({ where: { slug: metadata.slug }, update: { active: true }, create: { name: metadata.name, slug: metadata.slug, active: true } }),
        tx.brand.upsert({ where: { slug: brandSlug }, update: { active: true }, create: { name: brandName, slug: brandSlug, active: true, description: 'Thương hiệu được nhập từ dữ liệu mẫu DummyJSON.' } }),
        tx.color.upsert({ where: { code: IMPORT_COLOR_CODE }, update: {}, create: { name: 'Mặc định', code: IMPORT_COLOR_CODE, hexCode: '#6B7280' } }),
        tx.size.upsert({ where: { code: IMPORT_SIZE_CODE }, update: {}, create: { name: 'Một cỡ', code: IMPORT_SIZE_CODE, displayOrder: 9_999 } }),
      ]);

      return tx.product.create({
        data: {
          name: product.title,
          slug,
          brandId: brand.id,
          categoryId: category.id,
          sport: metadata.sport,
          gender: metadata.gender,
          description: 'Sản phẩm mẫu được nhập từ DummyJSON. Vui lòng biên tập nội dung, giá và thông tin biến thể trước khi xuất bản.',
          details: product.description ? `Mô tả gốc từ nguồn mẫu: ${product.description}` : undefined,
          basePrice,
          salePrice,
          status: ProductStatus.DRAFT,
          isNew: true,
          metaTitle: product.title,
          images: { create: images.slice(0, 6).map((url, index) => ({ url, altText: product.title, isPrimary: index === 0, displayOrder: index })) },
          variants: { create: { colorId: color.id, sizeId: size.id, sku: `DUMMYJSON-${product.id}`, stock: Math.max(0, Math.floor(Number(product.stock) || 0)), status: ProductStatus.DRAFT } },
        },
      });
    });

    return { id: product.id, name: created.name, imported: true, productId: created.id };
  }

  private async fetchJson<T>(url: string): Promise<T> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8_000);
    try {
      const response = await fetch(url, { headers: { Accept: 'application/json', 'User-Agent': 'APEXCORE catalog importer (development)' }, signal: controller.signal });
      if (!response.ok) throw new Error(`DummyJSON returned ${response.status}`);
      return await response.json() as T;
    } catch {
      throw new BadGatewayException('Không thể lấy dữ liệu mẫu từ DummyJSON. Vui lòng thử lại sau.');
    } finally {
      clearTimeout(timeout);
    }
  }
}
