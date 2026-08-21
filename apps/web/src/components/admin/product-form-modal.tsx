'use client';
/* eslint-disable @next/next/no-img-element */

import { useMemo, useState, type FormEvent } from 'react';
import { Check, ImagePlus, Plus, Trash2, X } from 'lucide-react';
import {
  Brand,
  Category,
  Color,
  Gender,
  Product,
  ProductStatus,
  Size,
  SportCategory,
} from '@apexcore/types';
import { api } from '../../lib/api-client';
import { calculateDiscount, cn, formatVND } from '../../lib/utils';
import { GENDER_LABELS, PRODUCT_STATUS_LABELS, SPORT_LABELS } from '../../lib/product-labels';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { toast } from 'sonner';

type ProductImageDraft = {
  id: string;
  url: string;
  altText: string;
  isPrimary: boolean;
};

type VariantDraft = {
  id: string;
  colorId: string;
  sizeId: string;
  sku: string;
  stock: number;
  priceOverride?: number;
};

type ProductFormState = {
  name: string;
  slug: string;
  brandId: string;
  categoryId: string;
  sport: SportCategory;
  gender: Gender;
  description: string;
  details: string;
  materials: string;
  basePrice: number;
  salePrice?: number;
  status: ProductStatus;
  isFeatured: boolean;
  isNew: boolean;
  metaTitle: string;
  metaDescription: string;
};

type ProductFormModalProps = {
  brands: Brand[];
  categories: Category[];
  colors: Color[];
  sizes: Size[];
  onCategoryCreated: (category: Category) => void;
  onClose: () => void;
  onCreated: () => void;
};

const inputStyle = 'h-12 w-full rounded-input border border-border bg-surface px-3 text-sm font-medium text-foreground transition-[border-color,box-shadow] focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand';
const labelStyle = 'mb-1.5 block text-xs font-bold uppercase tracking-wider text-foreground-secondary';

function makeId() {
  return Math.random().toString(36).slice(2, 10);
}

function makeSlug(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function skuPart(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 5)
    .toUpperCase();
}

function SectionTitle({ title, description }: { title: string; description: string }) {
  return (
    <div className="border-b border-border pb-3">
      <h4 className="text-sm font-black uppercase tracking-tight text-foreground">{title}</h4>
      <p className="mt-1 text-sm text-foreground-muted">{description}</p>
    </div>
  );
}

function ProductContentPreview({
  form,
  imageUrl,
  brandName,
  categoryName,
  colorNames,
  sizeNames,
  totalStock,
  variantCount,
}: {
  form: ProductFormState;
  imageUrl?: string;
  brandName?: string;
  categoryName?: string;
  colorNames: string[];
  sizeNames: string[];
  totalStock: number;
  variantCount: number;
}) {
  const discount = calculateDiscount(form.basePrice, form.salePrice);
  const statusText = PRODUCT_STATUS_LABELS[form.status];

  return (
    <div className="overflow-hidden rounded-card border border-border bg-surface shadow-subtle">
      <div className="flex items-center justify-between border-b border-border bg-bg-secondary px-4 py-3">
        <div>
          <p className="section-kicker">Xem trước trực tiếp</p>
          <p className="mt-1 text-sm font-bold text-foreground">Hiển thị khi khách hàng xem sản phẩm</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand">
          <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" /> Đang cập nhật
        </span>
      </div>
      <div className="grid gap-0 lg:grid-cols-[minmax(260px,0.85fr)_minmax(0,1.15fr)]">
        <div className="relative min-h-[260px] overflow-hidden bg-bg-secondary">
          {imageUrl ? (
            <img src={imageUrl} alt={form.name || 'Xem trước sản phẩm'} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full min-h-[260px] items-center justify-center text-sm font-medium text-foreground-muted">Chưa có ảnh đại diện</div>
          )}
          <div className="absolute left-3 top-3 flex flex-wrap gap-2">
            {form.isNew && <span className="rounded-full bg-zinc-950 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-white">Mới</span>}
            {discount > 0 && <span className="rounded-full bg-primary px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-white">-{discount}%</span>}
          </div>
        </div>
        <article className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold uppercase tracking-wider text-foreground-muted">
            <span>{brandName || 'Thương hiệu'}</span>
            <span aria-hidden="true">•</span>
            <span>{categoryName || SPORT_LABELS[form.sport]}</span>
            {form.isFeatured && <span className="rounded-full bg-brand-soft px-2 py-0.5 text-brand">Nổi bật</span>}
          </div>
          <h5 className="mt-3 text-2xl font-black uppercase leading-tight tracking-tight text-foreground sm:text-3xl">
            {form.name || 'Tên sản phẩm của bạn'}
          </h5>
          <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-xl font-black text-foreground">{formatVND(form.salePrice ?? form.basePrice)}</span>
            {form.salePrice !== undefined && <span className="text-sm text-foreground-muted line-through">{formatVND(form.basePrice)}</span>}
            <span className={cn('rounded-full px-2.5 py-1 text-xs font-bold', form.status === ProductStatus.ACTIVE ? 'bg-green-50 text-status-success' : 'bg-bg-secondary text-foreground-secondary')}>
              {statusText}
            </span>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-foreground-secondary">
            {form.description || 'Mô tả ngắn sẽ xuất hiện tại đây khi bạn bắt đầu nhập nội dung.'}
          </p>
          <dl className="mt-5 grid gap-3 border-t border-border pt-4 text-sm sm:grid-cols-2">
            <div><dt className="font-bold text-foreground">Môn thể thao</dt><dd className="mt-1 text-foreground-secondary">{SPORT_LABELS[form.sport]}</dd></div>
            <div><dt className="font-bold text-foreground">Giới tính</dt><dd className="mt-1 text-foreground-secondary">{GENDER_LABELS[form.gender]}</dd></div>
            <div><dt className="font-bold text-foreground">Màu sắc</dt><dd className="mt-1 text-foreground-secondary">{colorNames.join(', ') || 'Chưa thêm biến thể'}</dd></div>
            <div><dt className="font-bold text-foreground">Kích cỡ</dt><dd className="mt-1 text-foreground-secondary">{sizeNames.join(', ') || 'Chưa thêm biến thể'}</dd></div>
          </dl>
          {(form.details || form.materials) && (
            <div className="mt-5 grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
              {form.details && <div><h6 className="text-sm font-bold text-foreground">Thông tin chi tiết</h6><p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-foreground-secondary">{form.details}</p></div>}
              {form.materials && <div><h6 className="text-sm font-bold text-foreground">Chất liệu và bảo quản</h6><p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-foreground-secondary">{form.materials}</p></div>}
            </div>
          )}
          {variantCount > 0 && <p className="mt-5 rounded-input bg-bg-secondary px-3 py-2 text-sm font-medium text-foreground-secondary">{variantCount} biến thể, tồn kho ban đầu {totalStock} sản phẩm.</p>}
        </article>
      </div>
    </div>
  );
}

export function ProductFormModal({
  brands,
  categories,
  colors,
  sizes,
  onCategoryCreated,
  onClose,
  onCreated,
}: ProductFormModalProps) {
  const [form, setForm] = useState<ProductFormState>(() => ({
    name: '',
    slug: '',
    brandId: brands[0]?.id ?? '',
    categoryId: categories[0]?.id ?? '',
    sport: SportCategory.RUNNING,
    gender: Gender.UNISEX,
    description: '',
    details: '',
    materials: '',
    basePrice: 2500000,
    salePrice: undefined,
    status: ProductStatus.DRAFT,
    isFeatured: false,
    isNew: true,
    metaTitle: '',
    metaDescription: '',
  }));
  const [images, setImages] = useState<ProductImageDraft[]>([
    {
      id: makeId(),
      url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&q=85',
      altText: '',
      isPrimary: true,
    },
  ]);
  const [variants, setVariants] = useState<VariantDraft[]>([]);
  const [slugEdited, setSlugEdited] = useState(false);
  const [isCategoryCreatorOpen, setIsCategoryCreatorOpen] = useState(false);
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [categoryDraft, setCategoryDraft] = useState({ name: '', slug: '', image: '', parentId: '' });
  const [categorySlugEdited, setCategorySlugEdited] = useState(false);
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const selectedBrand = brands.find((brand) => brand.id === form.brandId);
  const selectedCategory = categories.find((category) => category.id === form.categoryId);
  const discount = calculateDiscount(form.basePrice, form.salePrice);
  const hasInvalidSalePrice = form.salePrice !== undefined && form.salePrice >= form.basePrice;

  const totalStock = useMemo(
    () => variants.reduce((total, variant) => total + variant.stock, 0),
    [variants],
  );
  const primaryImage = images.find((image) => image.isPrimary && image.url.trim())?.url || images.find((image) => image.url.trim())?.url;
  const previewColorNames = Array.from(new Set(variants.map((variant) => colors.find((color) => color.id === variant.colorId)?.name).filter(Boolean))) as string[];
  const previewSizeNames = Array.from(new Set(variants.map((variant) => sizes.find((size) => size.id === variant.sizeId)?.name).filter(Boolean))) as string[];

  const createSku = (colorId: string, sizeId: string) => {
    const color = colors.find((item) => item.id === colorId);
    const size = sizes.find((item) => item.id === sizeId);
    const productCode = skuPart(form.slug || form.name) || 'PRODUCT';
    const brandCode = skuPart(selectedBrand?.name || 'APEX');
    return [brandCode, productCode, skuPart(color?.code || color?.name || 'COLOR'), skuPart(size?.code || size?.name || 'SIZE')]
      .filter(Boolean)
      .join('-');
  };

  const updateForm = <K extends keyof ProductFormState>(key: K, value: ProductFormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const addImage = () => {
    setImages((current) => [
      ...current,
      { id: makeId(), url: '', altText: '', isPrimary: current.length === 0 },
    ]);
  };

  const updateImage = (id: string, patch: Partial<ProductImageDraft>) => {
    setImages((current) => current.map((image) => (image.id === id ? { ...image, ...patch } : image)));
  };

  const markPrimaryImage = (id: string) => {
    setImages((current) => current.map((image) => ({ ...image, isPrimary: image.id === id })));
  };

  const removeImage = (id: string) => {
    setImages((current) => {
      const next = current.filter((image) => image.id !== id);
      if (next.length > 0 && !next.some((image) => image.isPrimary)) next[0].isPrimary = true;
      return next;
    });
  };

  const addVariant = () => {
    const colorId = colors[0]?.id ?? '';
    const sizeId = sizes[0]?.id ?? '';
    setVariants((current) => [
      ...current,
      {
        id: makeId(),
        colorId,
        sizeId,
        sku: createSku(colorId, sizeId),
        stock: 0,
      },
    ]);
  };

  const updateVariant = (id: string, patch: Partial<VariantDraft>) => {
    setVariants((current) => current.map((variant) => (variant.id === id ? { ...variant, ...patch } : variant)));
  };

  const refreshVariantSku = (id: string, colorId: string, sizeId: string) => {
    updateVariant(id, { colorId, sizeId, sku: createSku(colorId, sizeId) });
  };

  const createCategory = async () => {
    const name = categoryDraft.name.trim();
    const slug = categoryDraft.slug.trim();
    if (!name || !slug) {
      toast.error('Hãy nhập tên và đường dẫn cho danh mục mới.');
      return;
    }

    setIsCreatingCategory(true);
    try {
      const response = await api.post<Category>('/categories', {
        name,
        slug,
        image: categoryDraft.image.trim() || undefined,
        parentId: categoryDraft.parentId || undefined,
      });
      if (!response.success || !response.data) {
        toast.error(response.message || 'Không thể tạo danh mục. Vui lòng thử lại.');
        return;
      }

      onCategoryCreated(response.data);
      updateForm('categoryId', response.data.id);
      setCategoryDraft({ name: '', slug: '', image: '', parentId: '' });
      setCategorySlugEdited(false);
      setIsCategoryCreatorOpen(false);
      toast.success(`Đã thêm danh mục ${response.data.name}`);
    } finally {
      setIsCreatingCategory(false);
    }
  };

  const validate = () => {
    if (!form.name.trim() || !form.slug || !form.brandId || !form.categoryId || !form.description.trim()) {
      return 'Hãy điền tên, đường dẫn, thương hiệu, danh mục và mô tả sản phẩm.';
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)) {
      return 'Đường dẫn chỉ dùng chữ thường, số và dấu gạch ngang.';
    }
    if (!Number.isInteger(form.basePrice) || form.basePrice < 0) {
      return 'Giá niêm yết phải là số nguyên từ 0 trở lên.';
    }
    if (form.salePrice !== undefined && (!Number.isInteger(form.salePrice) || form.salePrice < 0 || hasInvalidSalePrice)) {
      return 'Giá ưu đãi phải thấp hơn giá niêm yết.';
    }

    const validImages = images.filter((image) => image.url.trim());
    if (validImages.length === 0) return 'Hãy thêm ít nhất một ảnh sản phẩm.';

    const combinations = new Set<string>();
    const skus = new Set<string>();
    for (const variant of variants) {
      if (!variant.colorId || !variant.sizeId || !variant.sku.trim()) {
        return 'Mỗi biến thể cần màu sắc, kích cỡ và SKU.';
      }
      if (!Number.isInteger(variant.stock) || variant.stock < 0) {
        return 'Tồn kho của biến thể phải là số nguyên từ 0 trở lên.';
      }
      const combination = `${variant.colorId}:${variant.sizeId}`;
      if (combinations.has(combination)) return 'Không thể lặp lại cùng một tổ hợp màu và cỡ.';
      if (skus.has(variant.sku.trim().toUpperCase())) return 'SKU của mỗi biến thể phải là duy nhất.';
      combinations.add(combination);
      skus.add(variant.sku.trim().toUpperCase());
    }
    return '';
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationError = validate();
    setFormError(validationError);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    const savedImages = images
      .filter((image) => image.url.trim())
      .map((image, index) => ({
        url: image.url.trim(),
        altText: image.altText.trim() || undefined,
        isPrimary: image.isPrimary || (index === 0 && !images.some((item) => item.isPrimary)),
        displayOrder: index,
      }));

    setIsSaving(true);
    try {
      const response = await api.post<Product>('/products', {
        ...form,
        name: form.name.trim(),
        slug: form.slug.trim(),
        description: form.description.trim(),
        details: form.details.trim() || undefined,
        materials: form.materials.trim() || undefined,
        metaTitle: form.metaTitle.trim() || undefined,
        metaDescription: form.metaDescription.trim() || undefined,
        images: savedImages,
        variants: variants.map(({ id, ...variant }) => ({
          ...variant,
          sku: variant.sku.trim().toUpperCase(),
          priceOverride: variant.priceOverride ?? undefined,
        })),
      });

      if (!response.success) {
        const message = response.message || 'Không thể tạo sản phẩm. Vui lòng thử lại.';
        setFormError(message);
        toast.error(message);
        return;
      }

      toast.success(form.status === ProductStatus.DRAFT ? 'Đã lưu sản phẩm nháp' : `Đã tạo ${form.name}`);
      onCreated();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="new-product-title">
      <button type="button" aria-label="Đóng biểu mẫu" onClick={onClose} className="fixed inset-0 cursor-default bg-black/60 backdrop-blur-sm" />
      <div className="relative z-10 flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-modal border border-border bg-surface shadow-modal">
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-7 sm:py-5">
          <div>
            <p className="section-kicker">Danh mục sản phẩm</p>
            <h3 id="new-product-title" className="mt-1 text-xl font-black uppercase tracking-tight text-foreground">Tạo sản phẩm mới</h3>
            <p className="mt-1 text-sm text-foreground-muted">Hoàn thiện thông tin, ảnh và biến thể trước khi lưu.</p>
          </div>
          <button type="button" onClick={onClose} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-foreground-secondary transition-colors hover:bg-brand-soft hover:text-brand" aria-label="Đóng">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="min-h-0 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
          <div className="space-y-8">
            {formError && (
              <div className="rounded-card border border-border-strong bg-surface-subtle px-4 py-3 text-sm font-medium text-status-error" role="alert">
                {formError}
              </div>
            )}

            <section className="space-y-4">
              <SectionTitle title="Thông tin cơ bản" description="Các trường này quyết định cách sản phẩm xuất hiện trong danh mục." />
              <div className="grid gap-4 md:grid-cols-2">
                <Input
                  label="Tên sản phẩm"
                  required
                  value={form.name}
                  placeholder="Ví dụ: Apex Carbon Velocity Pro"
                  onChange={(event) => {
                    const name = event.target.value;
                    setForm((current) => ({ ...current, name, slug: slugEdited ? current.slug : makeSlug(name) }));
                  }}
                />
                <Input
                  label="Đường dẫn URL"
                  required
                  value={form.slug}
                  placeholder="apex-carbon-velocity-pro"
                  helperText="Tự tạo từ tên, có thể chỉnh sửa để tối ưu SEO."
                  onChange={(event) => {
                    setSlugEdited(true);
                    updateForm('slug', makeSlug(event.target.value));
                  }}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className={labelStyle}>Thương hiệu</label>
                  <select value={form.brandId} onChange={(event) => updateForm('brandId', event.target.value)} className={inputStyle} required>
                    {brands.length === 0 && <option value="">Chưa có thương hiệu</option>}
                    {brands.map((brand) => <option key={brand.id} value={brand.id}>{brand.name}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-2 lg:col-span-1">
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-foreground-secondary">Danh mục</label>
                    <button type="button" onClick={() => setIsCategoryCreatorOpen((current) => !current)} className="text-xs font-bold text-brand hover:underline">{isCategoryCreatorOpen ? 'Đóng' : '+ Thêm danh mục'}</button>
                  </div>
                  <select value={form.categoryId} onChange={(event) => updateForm('categoryId', event.target.value)} className={inputStyle} required>
                    {categories.length === 0 && <option value="">Chưa có danh mục</option>}
                    {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelStyle}>Môn thể thao</label>
                  <select value={form.sport} onChange={(event) => updateForm('sport', event.target.value as SportCategory)} className={inputStyle}>
                    {Object.values(SportCategory).map((sport) => <option key={sport} value={sport}>{SPORT_LABELS[sport]}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelStyle}>Giới tính</label>
                  <select value={form.gender} onChange={(event) => updateForm('gender', event.target.value as Gender)} className={inputStyle}>
                    {Object.values(Gender).map((gender) => <option key={gender} value={gender}>{GENDER_LABELS[gender]}</option>)}
                  </select>
                </div>
              </div>
              {isCategoryCreatorOpen && (
                <div className="rounded-card border border-brand/30 bg-brand-soft/40 p-4">
                  <div className="mb-3 flex items-center justify-between gap-3"><div><p className="text-sm font-black text-foreground">Thêm danh mục mới</p><p className="mt-1 text-sm text-foreground-secondary">Danh mục vừa tạo sẽ được chọn ngay cho sản phẩm này.</p></div><Plus className="h-5 w-5 text-brand" aria-hidden="true" /></div>
                  <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                    <Input label="Tên danh mục" value={categoryDraft.name} placeholder="Ví dụ: Giày tennis" onChange={(event) => { const name = event.target.value; setCategoryDraft((current) => ({ ...current, name, slug: categorySlugEdited ? current.slug : makeSlug(name) })); }} />
                    <Input label="Đường dẫn URL" value={categoryDraft.slug} placeholder="giay-tennis" onChange={(event) => { setCategorySlugEdited(true); setCategoryDraft((current) => ({ ...current, slug: makeSlug(event.target.value) })); }} />
                    <Input label="Ảnh đại diện" value={categoryDraft.image} placeholder="https://... (tùy chọn)" onChange={(event) => setCategoryDraft((current) => ({ ...current, image: event.target.value }))} />
                    <div><label className={labelStyle}>Danh mục cha</label><select value={categoryDraft.parentId} onChange={(event) => setCategoryDraft((current) => ({ ...current, parentId: event.target.value }))} className={inputStyle}><option value="">Không có</option>{categories.filter((category) => !category.parentId).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></div>
                  </div>
                  <div className="mt-3 flex justify-end"><Button type="button" size="sm" onClick={createCategory} isLoading={isCreatingCategory}>Tạo danh mục</Button></div>
                </div>
              )}
            </section>

            <section className="space-y-4">
              <SectionTitle title="Giá bán và hiển thị" description="Thiết lập giá, trạng thái xuất bản và các nhãn bán hàng." />
              <div className="grid gap-4 md:grid-cols-3">
                <Input label="Giá niêm yết (VND)" type="number" min="0" step="1" required value={form.basePrice} onChange={(event) => updateForm('basePrice', Number(event.target.value))} />
                <Input label="Giá ưu đãi (VND)" type="number" min="0" step="1" error={hasInvalidSalePrice ? 'Phải thấp hơn giá niêm yết.' : undefined} value={form.salePrice ?? ''} onChange={(event) => updateForm('salePrice', event.target.value ? Number(event.target.value) : undefined)} />
                <div>
                  <label className={labelStyle}>Trạng thái</label>
                  <select value={form.status} onChange={(event) => updateForm('status', event.target.value as ProductStatus)} className={inputStyle}>
                    {Object.values(ProductStatus).map((status) => <option key={status} value={status}>{PRODUCT_STATUS_LABELS[status]}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex flex-col gap-3 rounded-card border border-border bg-bg-secondary p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-bold text-foreground">Xem trước giá hiển thị</p>
                  <p className="mt-1 text-sm text-foreground-muted">Khách hàng sẽ thấy giá theo trạng thái khuyến mãi hiện tại.</p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-lg font-black text-foreground">{formatVND(form.salePrice ?? form.basePrice)}</p>
                  {discount > 0 && <p className="text-sm font-bold text-status-success">Tiết kiệm {discount}% so với {formatVND(form.basePrice)}</p>}
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer items-start gap-3 rounded-card border border-border p-4 transition-colors hover:border-brand">
                  <input type="checkbox" checked={form.isNew} onChange={(event) => updateForm('isNew', event.target.checked)} className="mt-0.5 h-4 w-4 accent-brand" />
                  <span><span className="block text-sm font-bold text-foreground">Gắn nhãn hàng mới</span><span className="mt-1 block text-sm text-foreground-muted">Hiển thị nhãn Mới trên thẻ sản phẩm.</span></span>
                </label>
                <label className="flex cursor-pointer items-start gap-3 rounded-card border border-border p-4 transition-colors hover:border-brand">
                  <input type="checkbox" checked={form.isFeatured} onChange={(event) => updateForm('isFeatured', event.target.checked)} className="mt-0.5 h-4 w-4 accent-brand" />
                  <span><span className="block text-sm font-bold text-foreground">Sản phẩm nổi bật</span><span className="mt-1 block text-sm text-foreground-muted">Ưu tiên dùng trong bộ sưu tập và chiến dịch.</span></span>
                </label>
              </div>
            </section>

            <section className="space-y-4">
              <SectionTitle title="Nội dung sản phẩm" description="Viết rõ lợi ích, cấu tạo và chất liệu để hỗ trợ quyết định mua hàng." />
              <div>
                <label className={labelStyle}>Mô tả ngắn</label>
                <textarea rows={4} required value={form.description} onChange={(event) => updateForm('description', event.target.value)} placeholder="Tóm tắt điểm nổi bật và đối tượng phù hợp..." className={`${inputStyle} h-auto resize-y py-3 leading-relaxed`} />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={labelStyle}>Thông tin chi tiết</label>
                  <textarea rows={5} value={form.details} onChange={(event) => updateForm('details', event.target.value)} placeholder="Công nghệ đệm, form giày, cách sử dụng..." className={`${inputStyle} h-auto resize-y py-3 leading-relaxed`} />
                </div>
                <div>
                  <label className={labelStyle}>Chất liệu và bảo quản</label>
                  <textarea rows={5} value={form.materials} onChange={(event) => updateForm('materials', event.target.value)} placeholder="Vật liệu thân giày, đế, hướng dẫn làm sạch..." className={`${inputStyle} h-auto resize-y py-3 leading-relaxed`} />
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <SectionTitle title="Xem trước nội dung" description="Bản xem trước tự thay đổi theo mọi thông tin, ảnh và biến thể bạn đang nhập." />
              <ProductContentPreview
                form={form}
                imageUrl={primaryImage}
                brandName={selectedBrand?.name}
                categoryName={selectedCategory?.name}
                colorNames={previewColorNames}
                sizeNames={previewSizeNames}
                totalStock={totalStock}
                variantCount={variants.length}
              />
            </section>

            <section className="space-y-4">
              <div className="flex flex-col gap-3 border-b border-border pb-3 sm:flex-row sm:items-end sm:justify-between">
                <SectionTitle title="Ảnh sản phẩm" description="Thêm nhiều góc chụp và chọn một ảnh đại diện." />
                <Button type="button" variant="outline" size="sm" onClick={addImage} className="shrink-0 gap-2"><ImagePlus className="h-4 w-4" /> Thêm ảnh</Button>
              </div>
              <div className="space-y-3">
                {images.map((image, index) => (
                  <div key={image.id} className="grid gap-3 rounded-card border border-border p-3 md:grid-cols-[84px_1fr_1fr_auto] md:items-center">
                    <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-input bg-bg-secondary text-foreground-muted">
                      {image.url ? <img src={image.url} alt={image.altText || `Ảnh sản phẩm ${index + 1}`} className="h-full w-full object-cover" /> : <ImagePlus className="h-5 w-5" aria-hidden="true" />}
                    </div>
                    <Input label={`URL ảnh ${index + 1}`} required={index === 0} value={image.url} placeholder="https://..." onChange={(event) => updateImage(image.id, { url: event.target.value })} />
                    <Input label="Văn bản thay thế" value={image.altText} placeholder="Mô tả góc chụp sản phẩm" onChange={(event) => updateImage(image.id, { altText: event.target.value })} />
                    <div className="flex items-end gap-2 pb-0 md:pb-0">
                      <button type="button" onClick={() => markPrimaryImage(image.id)} className={cn('flex h-11 items-center gap-1.5 rounded-input border px-3 text-sm font-bold transition-colors', image.isPrimary ? 'border-brand bg-brand-soft text-brand' : 'border-border text-foreground-secondary hover:border-brand')} aria-pressed={image.isPrimary}>
                        <Check className="h-4 w-4" /> {image.isPrimary ? 'Đại diện' : 'Chọn'}
                      </button>
                      <button type="button" disabled={images.length === 1} onClick={() => removeImage(image.id)} className="flex h-11 w-11 items-center justify-center rounded-input text-status-error transition-colors hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40" aria-label={`Xóa ảnh ${index + 1}`}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex flex-col gap-3 border-b border-border pb-3 sm:flex-row sm:items-end sm:justify-between">
                <SectionTitle title="Biến thể và tồn kho" description="Tạo tổ hợp màu, cỡ, SKU và số lượng ban đầu cho từng phiên bản." />
                <Button type="button" variant="outline" size="sm" onClick={addVariant} disabled={colors.length === 0 || sizes.length === 0} className="shrink-0 gap-2"><Plus className="h-4 w-4" /> Thêm biến thể</Button>
              </div>
              {variants.length === 0 ? (
                <div className="rounded-card border border-dashed border-border-strong bg-bg-secondary px-4 py-6 text-center">
                  <p className="text-sm font-bold text-foreground">Chưa có biến thể</p>
                  <p className="mt-1 text-sm text-foreground-muted">Bạn có thể lưu sản phẩm không biến thể, hoặc thêm màu và cỡ để quản lý tồn kho chi tiết.</p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-card border border-border">
                  <table className="min-w-[760px] w-full text-left text-sm">
                    <thead className="border-b border-border bg-bg-secondary text-xs font-bold uppercase tracking-wider text-foreground-muted"><tr><th className="p-3">Màu sắc</th><th className="p-3">Kích cỡ</th><th className="p-3">SKU</th><th className="p-3">Tồn kho</th><th className="p-3">Giá riêng</th><th className="p-3"><span className="sr-only">Xóa</span></th></tr></thead>
                    <tbody className="divide-y divide-border">
                      {variants.map((variant) => (
                        <tr key={variant.id}>
                          <td className="p-3"><select value={variant.colorId} onChange={(event) => refreshVariantSku(variant.id, event.target.value, variant.sizeId)} className="h-10 min-w-32 rounded-input border border-border bg-surface px-2 text-sm"><option value="">Chọn màu</option>{colors.map((color) => <option key={color.id} value={color.id}>{color.name}</option>)}</select></td>
                          <td className="p-3"><select value={variant.sizeId} onChange={(event) => refreshVariantSku(variant.id, variant.colorId, event.target.value)} className="h-10 min-w-28 rounded-input border border-border bg-surface px-2 text-sm"><option value="">Chọn cỡ</option>{sizes.map((size) => <option key={size.id} value={size.id}>{size.name}</option>)}</select></td>
                          <td className="p-3"><input value={variant.sku} onChange={(event) => updateVariant(variant.id, { sku: event.target.value.toUpperCase() })} className="h-10 min-w-52 rounded-input border border-border bg-surface px-3 text-sm font-semibold" /></td>
                          <td className="p-3"><input type="number" min="0" step="1" value={variant.stock} onChange={(event) => updateVariant(variant.id, { stock: Math.max(0, Number(event.target.value)) })} className="h-10 w-24 rounded-input border border-border bg-surface px-3 text-sm" /></td>
                          <td className="p-3"><input type="number" min="0" step="1" value={variant.priceOverride ?? ''} placeholder="Theo giá chung" onChange={(event) => updateVariant(variant.id, { priceOverride: event.target.value ? Number(event.target.value) : undefined })} className="h-10 w-36 rounded-input border border-border bg-surface px-3 text-sm" /></td>
                          <td className="p-3"><button type="button" onClick={() => setVariants((current) => current.filter((item) => item.id !== variant.id))} className="flex h-10 w-10 items-center justify-center rounded-input text-status-error transition-colors hover:bg-surface-subtle" aria-label={`Xóa biến thể ${variant.sku}`}><Trash2 className="h-4 w-4" /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {variants.length > 0 && <p className="text-sm font-medium text-foreground-secondary">Tổng tồn kho ban đầu: <span className="font-black text-foreground">{totalStock}</span> sản phẩm</p>}
            </section>

            <section className="space-y-4">
              <SectionTitle title="Tối ưu tìm kiếm" description="Các trường này là tùy chọn. Để trống để hệ thống dùng tên và mô tả sản phẩm." />
              <div className="grid gap-4 md:grid-cols-2">
                <Input label="Tiêu đề SEO" value={form.metaTitle} maxLength={70} helperText={`${form.metaTitle.length}/70 ký tự`} onChange={(event) => updateForm('metaTitle', event.target.value)} />
                <div><label className={labelStyle}>Mô tả SEO</label><textarea rows={3} value={form.metaDescription} maxLength={160} onChange={(event) => updateForm('metaDescription', event.target.value)} className={`${inputStyle} h-auto resize-y py-3`} /><p className="mt-1 text-sm text-foreground-muted">{form.metaDescription.length}/160 ký tự</p></div>
              </div>
            </section>
          </div>

          <div className="sticky bottom-0 mt-8 flex flex-col-reverse gap-3 border-t border-border bg-surface pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-foreground-muted">{form.status === ProductStatus.DRAFT ? 'Sản phẩm sẽ được lưu dưới dạng nháp.' : 'Sản phẩm sẽ dùng trạng thái bạn đã chọn.'}</p>
            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={onClose}>Hủy</Button>
              <Button type="submit" isLoading={isSaving}>{form.status === ProductStatus.DRAFT ? 'Lưu bản nháp' : 'Tạo sản phẩm'}</Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
