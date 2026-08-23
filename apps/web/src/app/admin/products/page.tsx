'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { Download, Plus, Search, Trash2 } from 'lucide-react';
import { api } from '../../../lib/api-client';
import { Product, Category, Brand, Color, ProductStatus, Size } from '@apexcore/types';
import { formatVND } from '../../../lib/utils';
import { GENDER_LABELS, PRODUCT_STATUS_LABELS, SPORT_LABELS } from '../../../lib/product-labels';
import { Button } from '../../../components/ui/button';
import { ProductFormModal } from '../../../components/admin/product-form-modal';
import { DummyJsonImportModal } from '../../../components/admin/dummyjson-import-modal';
import { toast } from 'sonner';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [colors, setColors] = useState<Color[]>([]);
  const [sizes, setSizes] = useState<Size[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProductStatus | 'ALL'>('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [updatingProductId, setUpdatingProductId] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    const [prodRes, facetsRes] = await Promise.all([
      api.get<Product[]>(`/products/admin/all${statusFilter === 'ALL' ? '' : `?status=${statusFilter}`}`),
      api.get<{ brands: Brand[]; categories: Category[]; colors: Color[]; sizes: Size[] }>('/products/facets'),
    ]);

    if (prodRes.success && prodRes.data) setProducts(prodRes.data);
    if (facetsRes.success && facetsRes.data) {
      setCategories(facetsRes.data.categories);
      setBrands(facetsRes.data.brands);
      setColors(facetsRes.data.colors);
      setSizes(facetsRes.data.sizes);
    }
    setIsLoading(false);
  }, [statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Bạn có chắc muốn xóa sản phẩm '${name}'?`)) return;
    const res = await api.delete(`/products/${id}`);
    if (res.success) {
      toast.success('Đã xóa sản phẩm');
      loadData();
    } else {
      toast.error(res.message || 'Không thể xóa sản phẩm đã có đơn hàng');
    }
  };

  const handleStatusChange = async (product: Product, status: ProductStatus) => {
    setUpdatingProductId(product.id);
    const response = await api.patch(`/products/${product.id}`, { status });
    setUpdatingProductId(null);

    if (response.success) {
      toast.success(`Đã chuyển '${product.name}' sang trạng thái ${PRODUCT_STATUS_LABELS[status]}`);
      loadData();
    } else {
      toast.error(response.message || 'Không thể cập nhật trạng thái sản phẩm');
    }
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.brand?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sport.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-foreground">
            QUẢN LÝ SẢN PHẨM
          </h1>
          <p className="text-xs text-foreground-muted">
            Tạo, cập nhật và quản lý giày, trang phục cùng thông số thể thao.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setIsImportModalOpen(true)} variant="outline" size="sm" className="text-xs font-bold uppercase gap-1.5">
            <Download className="w-4 h-4" /> Nhập dữ liệu mẫu
          </Button>
          <Button onClick={() => setIsModalOpen(true)} size="sm" className="text-xs font-bold uppercase gap-1.5">
            <Plus className="w-4 h-4" /> Thêm sản phẩm
          </Button>
        </div>
      </div>

      {/* Search Filter Bar */}
      <div className="flex items-center gap-2 p-3 rounded-card bg-surface border border-border">
        <Search className="w-4 h-4 text-foreground-muted" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Lọc sản phẩm theo tên, thương hiệu hoặc môn thể thao..."
          className="w-full text-xs font-medium bg-transparent focus:outline-none text-foreground placeholder:text-foreground-muted"
        />
      </div>

      <div className="flex flex-wrap gap-2" aria-label="Lọc theo trạng thái sản phẩm">
        {(['ALL', ...Object.values(ProductStatus)] as const).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`rounded-full border px-3 py-2 text-xs font-bold transition-colors ${statusFilter === status ? 'border-brand bg-brand text-white' : 'border-border bg-surface text-foreground-secondary hover:border-brand hover:text-brand'}`}
          >
            {status === 'ALL' ? 'Tất cả' : PRODUCT_STATUS_LABELS[status]}
          </button>
        ))}
      </div>

      {/* Products Table */}
      <div className="rounded-card border border-border bg-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-bg-secondary text-[11px] font-bold uppercase tracking-wider text-foreground-muted border-b border-border">
              <tr>
                <th className="p-4">Chi tiết sản phẩm</th>
                <th className="p-4">Môn thể thao</th>
                <th className="p-4">Giá</th>
                <th className="p-4">Trạng thái</th>
                <th className="p-4">Biến thể / tồn kho</th>
                <th className="p-4">Đánh giá</th>
                <th className="p-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredProducts.map((product) => {
                const img = product.images[0]?.url || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200&q=80';
                const totalStock = product.variants?.reduce((sum, v) => sum + v.stock, 0) || 0;

                return (
                  <tr key={product.id} className="hover:bg-bg-secondary/50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12 rounded-input overflow-hidden bg-bg-secondary flex-shrink-0">
                          <Image src={img} alt={product.name} fill sizes="48px" className="object-cover" />
                        </div>
                        <div>
                          <span className="font-bold text-foreground block">{product.name}</span>
                          <span className="text-foreground-muted text-[11px]">
                            {product.brand?.name} • {GENDER_LABELS[product.gender]}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-bold uppercase text-[11px] text-foreground-secondary">
                      {SPORT_LABELS[product.sport]}
                    </td>
                    <td className="p-4">
                      <span className="font-black text-foreground block">
                        {formatVND(product.salePrice ?? product.basePrice)}
                      </span>
                      {product.salePrice && (
                        <span className="text-[10px] text-foreground-muted line-through">
                          {formatVND(product.basePrice)}
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${product.status === ProductStatus.ACTIVE ? 'bg-green-50 text-status-success' : product.status === ProductStatus.DRAFT ? 'bg-amber-50 text-amber-700' : 'bg-bg-secondary text-foreground-secondary'}`}>
                        {PRODUCT_STATUS_LABELS[product.status]}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`font-bold ${totalStock <= 5 ? 'text-status-error' : 'text-foreground'}`}>
                        {totalStock} sản phẩm
                      </span>
                      <span className="text-[11px] text-foreground-muted block">
                        ({product.variants?.length || 0} biến thể)
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="font-bold">{product.avgRating?.toFixed(1) || '5.0'} ★</span>
                      <span className="text-[11px] text-foreground-muted block">
                        ({product.reviewCount || 0} đánh giá)
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {product.status === ProductStatus.DRAFT && (
                        <button
                          type="button"
                          disabled={updatingProductId === product.id}
                          onClick={() => handleStatusChange(product, ProductStatus.ACTIVE)}
                          className="mr-2 rounded-btn bg-brand px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-white transition-colors hover:bg-brand/90 disabled:opacity-50"
                        >
                          {updatingProductId === product.id ? 'Đang lưu...' : 'Xuất bản'}
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(product.id, product.name)}
                        className="text-status-error hover:underline font-semibold p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {!isLoading && filteredProducts.length === 0 && (
                <tr><td colSpan={7} className="p-10 text-center text-sm text-foreground-muted">Không có sản phẩm ở trạng thái này.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <ProductFormModal
          brands={brands}
          categories={categories}
          colors={colors}
          sizes={sizes}
          onCategoryCreated={(category) => setCategories((current) => [...current, category])}
          onClose={() => setIsModalOpen(false)}
          onCreated={() => {
            setIsModalOpen(false);
            loadData();
          }}
        />
      )}

      {isImportModalOpen && (
        <DummyJsonImportModal
          onClose={() => setIsImportModalOpen(false)}
          onImported={() => {
            setIsImportModalOpen(false);
            loadData();
          }}
        />
      )}
    </div>
  );
}
