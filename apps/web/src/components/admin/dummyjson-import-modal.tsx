'use client';

import { useEffect, useMemo, useState } from 'react';
import { Download, Loader2, Search, X } from 'lucide-react';
import { api } from '../../lib/api-client';
import { formatVND } from '../../lib/utils';
import { Button } from '../ui/button';
import { toast } from 'sonner';

type DummyJsonProduct = {
  id: number;
  name: string;
  brand: string;
  category: string;
  image: string | null;
  priceUsd: number;
  estimatedPriceVnd: number;
  stock: number;
  rating: number | null;
};

type DummyJsonImportModalProps = {
  onClose: () => void;
  onImported: () => void;
};

export function DummyJsonImportModal({ onClose, onImported }: DummyJsonImportModalProps) {
  const [products, setProducts] = useState<DummyJsonProduct[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isImporting, setIsImporting] = useState(false);

  useEffect(() => {
    async function loadPreview() {
      setIsLoading(true);
      const response = await api.get<DummyJsonProduct[]>('/catalog-imports/dummyjson');
      if (response.success && response.data) {
        setProducts(response.data);
      } else {
        toast.error(response.message || 'Không thể tải danh sách sản phẩm mẫu.');
      }
      setIsLoading(false);
    }
    loadPreview();
  }, []);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return products;
    return products.filter((product) => [product.name, product.brand, product.category].some((value) => value.toLowerCase().includes(query)));
  }, [products, search]);

  function toggleProduct(id: number) {
    setSelectedIds((current) => {
      if (current.includes(id)) return current.filter((selectedId) => selectedId !== id);
      if (current.length >= 20) {
        toast.warning('Mỗi lần chỉ có thể nhập tối đa 20 sản phẩm.');
        return current;
      }
      return [...current, id];
    });
  }

  async function importSelected() {
    if (selectedIds.length === 0) {
      toast.error('Hãy chọn ít nhất một sản phẩm để nhập.');
      return;
    }

    setIsImporting(true);
    const response = await api.post<{ imported: number; skipped: number }>('/catalog-imports/dummyjson', { ids: selectedIds });
    setIsImporting(false);

    if (!response.success || !response.data) {
      toast.error(response.message || 'Không thể nhập sản phẩm mẫu.');
      return;
    }

    toast.success(`Đã nhập ${response.data.imported} sản phẩm ở trạng thái bản nháp${response.data.skipped ? `; bỏ qua ${response.data.skipped} sản phẩm đã có` : ''}.`);
    onImported();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-3 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="dummyjson-import-title">
      <button type="button" className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} aria-label="Đóng hộp thoại nhập sản phẩm" />
      <div className="relative z-10 grid h-[min(46rem,calc(100dvh-1.5rem))] w-full max-w-5xl grid-rows-[auto_auto_minmax(0,1fr)_auto] overflow-hidden rounded-modal border border-border bg-surface shadow-modal sm:h-[min(46rem,calc(100dvh-3rem))]">
        <div className="flex min-w-0 items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-7 sm:py-5">
          <div>
            <p className="section-kicker">DỮ LIỆU MẪU MIỄN PHÍ</p>
            <h2 id="dummyjson-import-title" className="mt-1 text-xl font-black uppercase tracking-tight text-foreground">Nhập sản phẩm từ DummyJSON</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-foreground-secondary">Chỉ chọn các sản phẩm phù hợp để nhập. Giá được quy đổi ước tính từ USD; toàn bộ sản phẩm mới sẽ ở trạng thái bản nháp.</p>
          </div>
          <button type="button" onClick={onClose} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-foreground-secondary hover:bg-bg-soft hover:text-foreground" aria-label="Đóng">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="shrink-0 border-b border-border px-5 py-3 sm:px-7">
          <label className="flex items-center gap-2 rounded-input border border-border bg-bg-secondary px-3 py-2.5">
            <Search className="h-4 w-4 text-foreground-muted" aria-hidden="true" />
            <span className="sr-only">Tìm sản phẩm mẫu</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tìm theo tên, thương hiệu hoặc danh mục..." className="w-full bg-transparent text-sm outline-none placeholder:text-foreground-muted" />
          </label>
        </div>

        <div className="min-h-0 overflow-y-auto overscroll-contain p-5 sm:p-7">
          {isLoading ? (
            <div className="flex min-h-52 items-center justify-center gap-3 text-sm font-medium text-foreground-muted"><Loader2 className="h-5 w-5 animate-spin" /> Đang tải dữ liệu mẫu...</div>
          ) : filteredProducts.length === 0 ? (
            <p className="py-16 text-center text-sm text-foreground-muted">Không tìm thấy sản phẩm phù hợp.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => {
                const selected = selectedIds.includes(product.id);
                return (
                  <label key={product.id} className={`flex cursor-pointer gap-3 rounded-card border p-3 transition-colors ${selected ? 'border-brand bg-brand-soft/40' : 'border-border hover:border-border-strong'}`}>
                    <input type="checkbox" checked={selected} onChange={() => toggleProduct(product.id)} className="mt-1 h-4 w-4 accent-brand" />
                    {product.image ? <img src={product.image} alt="" className="h-16 w-16 shrink-0 rounded-input bg-bg-secondary object-cover" /> : <div className="h-16 w-16 shrink-0 rounded-input bg-bg-secondary" />}
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold text-foreground">{product.name}</span>
                      <span className="mt-0.5 block truncate text-xs text-foreground-muted">{product.brand} · {product.category}</span>
                      <span className="mt-2 block text-sm font-black text-foreground">{formatVND(product.estimatedPriceVnd)}</span>
                      <span className="block text-[11px] text-foreground-muted">${product.priceUsd} · Tồn mẫu: {product.stock}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-border bg-surface px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <p className="text-sm font-medium text-foreground-secondary">Đã chọn <strong className="text-foreground">{selectedIds.length}</strong>/20 sản phẩm</p>
          <div className="flex gap-3">
            <Button type="button" variant="outline" onClick={onClose}>Hủy</Button>
            <Button type="button" onClick={importSelected} isLoading={isImporting} disabled={isLoading || selectedIds.length === 0} className="gap-2"><Download className="h-4 w-4" /> Nhập sản phẩm đã chọn</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
