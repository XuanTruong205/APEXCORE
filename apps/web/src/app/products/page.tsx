'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Filter, X, ChevronDown, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { api } from '../../lib/api-client';
import { Product, Category, Brand, SportCategory, Gender } from '@apexcore/types';
import { ProductCard } from '../../components/ui/product-card';
import { Skeleton } from '../../components/ui/skeleton';
import { Button } from '../../components/ui/button';
import { useTranslation } from '../../stores/use-language-store';
import { GENDER_LABELS, SPORT_LABELS } from '../../lib/product-labels';

function ProductListingContent() {
  const { t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Parse filters from URL
  const selectedCategory = searchParams.get('category') || '';
  const selectedBrand = searchParams.get('brand') || '';
  const selectedSport = searchParams.get('sport') || '';
  const selectedGender = searchParams.get('gender') || '';
  const selectedSize = searchParams.get('size') || '';
  const selectedSort = searchParams.get('sort') || 'newest';
  const searchTerm = searchParams.get('search') || '';
  const isNew = searchParams.get('isNew') === 'true';

  // Load facets
  useEffect(() => {
    async function loadFacets() {
      const [catRes, brandRes] = await Promise.all([
        api.get<Category[]>('/categories'),
        api.get<Brand[]>('/brands'),
      ]);
      if (catRes.success && catRes.data) setCategories(catRes.data);
      if (brandRes.success && brandRes.data) setBrands(brandRes.data);
    }
    loadFacets();
  }, []);

  // Fetch filtered products
  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setIsLoading(true);
      setLoadError('');
      const params = new URLSearchParams(searchParams.toString());
      if (!params.has('limit')) params.set('limit', '24');

      const res = await api.get<Product[]>(`/products?${params.toString()}`, {
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;

      if (res.success && res.data) {
        setProducts(res.data);
        setTotalCount(res.meta?.total ?? res.data.length);
      } else {
        setProducts([]);
        setTotalCount(0);
        setLoadError(res.message || 'Không thể tải danh mục sản phẩm.');
      }
      setIsLoading(false);
    }
    loadProducts();

    return () => controller.abort();
  }, [searchParams, reloadKey]);

  useEffect(() => {
    if (!isMobileFilterOpen) return;
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMobileFilterOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isMobileFilterOpen]);

  const updateFilter = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== 'ALL') {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.delete('page'); // Reset to page 1 on filter change
    router.push(`/products?${params.toString()}`);
  };

  const clearAllFilters = () => {
    router.push('/products');
  };

  const sportsList = [
    { value: 'RUNNING', label: 'Chạy bộ & Marathon' },
    { value: 'FOOTBALL', label: 'Bóng đá' },
    { value: 'BASKETBALL', label: 'Bóng rổ' },
    { value: 'TRAINING', label: 'Gym & tập luyện' },
    { value: 'LIFESTYLE', label: 'Phong cách thường ngày' },
    { value: 'ACCESSORIES', label: 'Phụ kiện' },
  ];

  const shoeSizes = ['EU-39', 'EU-40', 'EU-41', 'EU-42', 'EU-43', 'EU-44', 'EU-45'];

  const hasActiveFilters =
    !!selectedCategory ||
    !!selectedBrand ||
    !!selectedSport ||
    !!selectedGender ||
    !!selectedSize ||
    !!searchTerm ||
    isNew;

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs font-medium text-foreground-muted mb-4">
        <Link href="/" className="hover:text-black">
          Trang chủ
        </Link>
        <span>/</span>
        <span className="text-foreground">Danh mục</span>
        {selectedCategory && (
          <>
            <span>/</span>
            <span className="text-foreground capitalize">{selectedCategory}</span>
          </>
        )}
        {selectedBrand && (
          <>
            <span>/</span>
            <span className="text-foreground capitalize">{selectedBrand}</span>
          </>
        )}
      </nav>

      {/* Heading & Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-border mb-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-foreground">
            {selectedSport
              ? `TRANG BỊ ${sportsList.find((sport) => sport.value === selectedSport)?.label || selectedSport}`
              : selectedBrand
                ? `HIỆU NĂNG ${selectedBrand.toUpperCase()}`
                : selectedCategory
                  ? selectedCategory.toUpperCase()
                  : t('catalog.allProducts')}
          </h1>
          <p className="text-xs font-semibold text-foreground-muted mt-1 uppercase tracking-wider">
            {t('catalog.showingProducts', { count: totalCount })}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Mobile Filter Trigger */}
          <button
            onClick={() => setIsMobileFilterOpen(true)}
            className="lg:hidden flex items-center gap-2 px-4 py-2.5 rounded-btn border border-border bg-surface text-xs font-bold uppercase tracking-wider"
          >
            <SlidersHorizontal className="w-4 h-4" /> {t('catalog.filters')}
            {hasActiveFilters && (
              <span className="w-2 h-2 rounded-full bg-brand" />
            )}
          </button>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 bg-surface border border-border rounded-btn px-3 py-2">
            <ArrowUpDown className="w-3.5 h-3.5 text-foreground-muted" />
            <select
              value={selectedSort}
              onChange={(e) => updateFilter('sort', e.target.value)}
              className="text-xs font-bold uppercase tracking-wider bg-transparent text-foreground focus:outline-none cursor-pointer"
            >
              <option value="newest">{t('catalog.sortNewest')}</option>
              <option value="popular">{t('catalog.sortPopular')}</option>
              <option value="price_asc">{t('catalog.sortPriceAsc')}</option>
              <option value="price_desc">{t('catalog.sortPriceDesc')}</option>
              <option value="rating">{t('catalog.sortRating')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Active Filter Pills */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-foreground-muted mr-1">
            {t('catalog.activeFilters')}
          </span>
          {selectedCategory && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-bg-soft border border-border text-xs font-semibold">
              Danh mục: {selectedCategory}
              <button onClick={() => updateFilter('category', null)}>
                <X className="w-3 h-3 hover:text-black" />
              </button>
            </span>
          )}
          {selectedBrand && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-bg-soft border border-border text-xs font-semibold">
              Thương hiệu: {selectedBrand}
              <button onClick={() => updateFilter('brand', null)}>
                <X className="w-3 h-3 hover:text-black" />
              </button>
            </span>
          )}
          {selectedSport && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-bg-soft border border-border text-xs font-semibold">
              Môn thể thao: {SPORT_LABELS[selectedSport as SportCategory] || selectedSport}
              <button onClick={() => updateFilter('sport', null)}>
                <X className="w-3 h-3 hover:text-black" />
              </button>
            </span>
          )}
          {selectedGender && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-bg-soft border border-border text-xs font-semibold">
              Giới tính: {GENDER_LABELS[selectedGender as Gender] || selectedGender}
              <button onClick={() => updateFilter('gender', null)}>
                <X className="w-3 h-3 hover:text-black" />
              </button>
            </span>
          )}
          {selectedSize && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-bg-soft border border-border text-xs font-semibold">
              Cỡ: {selectedSize}
              <button onClick={() => updateFilter('size', null)}>
                <X className="w-3 h-3 hover:text-black" />
              </button>
            </span>
          )}
          {searchTerm && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-bg-soft border border-border text-xs font-semibold">
              Tìm kiếm: &quot;{searchTerm}&quot;
              <button onClick={() => updateFilter('search', null)}>
                <X className="w-3 h-3 hover:text-black" />
              </button>
            </span>
          )}
          <button
            onClick={clearAllFilters}
            className="text-xs font-bold text-status-error hover:underline ml-2"
          >
            {t('catalog.clearAll')}
          </button>
        </div>
      )}

      {/* Layout: Sticky Sidebar + Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Desktop Sticky Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 space-y-8 pr-6 border-r border-border sticky top-24 h-[calc(100vh-120px)] overflow-y-auto">
          {/* Gender */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              {t('catalog.gender')}
            </h3>
            <div className="space-y-1.5">
              {['ALL', 'MEN', 'WOMEN', 'UNISEX'].map((g) => (
                <button
                  key={g}
                  onClick={() => updateFilter('gender', g === 'ALL' ? null : g)}
                  className={`block w-full text-left text-xs py-1 transition-colors font-medium ${
                    (g === 'ALL' && !selectedGender) || selectedGender === g
                      ? 'font-bold text-black'
                      : 'text-foreground-secondary hover:text-black'
                  }`}
                >
                  {g === 'ALL' ? t('catalog.allGenders') : GENDER_LABELS[g as Gender]}
                </button>
              ))}
            </div>
          </div>

          {/* Sport Category */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              {t('catalog.sportDiscipline')}
            </h3>
            <div className="space-y-1.5">
              <button
                onClick={() => updateFilter('sport', null)}
                className={`block w-full text-left text-xs py-1 transition-colors font-medium ${
                  !selectedSport ? 'font-bold text-black' : 'text-foreground-secondary hover:text-black'
                }`}
              >
                {t('catalog.allSports')}
              </button>
              {sportsList.map((s) => (
                <button
                  key={s.value}
                  onClick={() => updateFilter('sport', s.value)}
                  className={`block w-full text-left text-xs py-1 transition-colors font-medium ${
                    selectedSport === s.value
                      ? 'font-bold text-black'
                      : 'text-foreground-secondary hover:text-black'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Brands */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              {t('catalog.brands')}
            </h3>
            <div className="space-y-1.5">
              <button
                onClick={() => updateFilter('brand', null)}
                className={`block w-full text-left text-xs py-1 transition-colors font-medium ${
                  !selectedBrand ? 'font-bold text-black' : 'text-foreground-secondary hover:text-black'
                }`}
              >
                {t('catalog.allBrands')}
              </button>
              {brands.map((b) => (
                <button
                  key={b.id}
                  onClick={() => updateFilter('brand', b.slug)}
                  className={`block w-full text-left text-xs py-1 transition-colors font-medium ${
                    selectedBrand === b.slug
                      ? 'font-bold text-black'
                      : 'text-foreground-secondary hover:text-black'
                  }`}
                >
                  {b.name}
                </button>
              ))}
            </div>
          </div>

          {/* Shoe Sizes */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              {t('catalog.shoeSize')}
            </h3>
            <div className="grid grid-cols-4 gap-1.5">
              {shoeSizes.map((sz) => (
                <button
                  key={sz}
                  onClick={() => updateFilter('size', selectedSize === sz ? null : sz)}
                  className={`py-1.5 text-xs font-bold rounded-input border transition-colors ${
                    selectedSize === sz
                      ? 'bg-black text-white border-black'
                      : 'border-border bg-surface text-foreground hover:border-black'
                  }`}
                >
                  {sz.replace('EU-', '')}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Product Grid Area */}
        <main className="lg:col-span-9">
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="w-full aspect-square rounded-card" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : loadError ? (
            <div className="py-20 text-center space-y-4" role="alert">
              <div className="w-16 h-16 rounded-full bg-bg-soft mx-auto flex items-center justify-center">
                <Filter className="w-8 h-8 text-foreground-muted" />
              </div>
              <h3 className="text-lg font-bold uppercase text-foreground">Chưa thể tải sản phẩm</h3>
              <p className="text-xs text-foreground-muted max-w-sm mx-auto">{loadError}</p>
              <Button onClick={() => setReloadKey((key) => key + 1)} variant="default" size="md">
                Thử lại
              </Button>
            </div>
          ) : products.length === 0 ? (
            <div className="py-20 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-bg-soft mx-auto flex items-center justify-center">
                <Filter className="w-8 h-8 text-foreground-muted" />
              </div>
              <h3 className="text-lg font-bold uppercase text-foreground">
                {t('catalog.noProducts')}
              </h3>
              <p className="text-xs text-foreground-muted max-w-sm mx-auto">
                {t('catalog.noProductsDesc')}
              </p>
              <Button onClick={clearAllFilters} variant="default" size="md">
                {t('catalog.resetFilters')}
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {products.map((product, index) => (
                <ProductCard key={product.id} product={product} priority={index < 2} />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Mobile Filter Drawer */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden lg:hidden" role="presentation">
          <div
            onClick={() => setIsMobileFilterOpen(false)}
            aria-hidden="true"
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          />
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="mobile-filter-title"
              className="w-screen max-w-sm bg-surface shadow-2xl flex flex-col justify-between p-6"
            >
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <h3 id="mobile-filter-title" className="text-base font-bold uppercase tracking-wider text-foreground">
                  {t('catalog.filters')}
                </h3>
                <button
                  onClick={() => setIsMobileFilterOpen(false)}
                  aria-label="Đóng bộ lọc"
                  className="p-1 text-foreground-secondary hover:text-black"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-6 space-y-6">
                {/* Gender */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
                    {t('catalog.gender')}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {['MEN', 'WOMEN', 'UNISEX'].map((g) => (
                      <button
                        key={g}
                        onClick={() => updateFilter('gender', selectedGender === g ? null : g)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-full border ${
                          selectedGender === g ? 'bg-black text-white' : 'border-border bg-bg-soft'
                        }`}
                      >
                        {GENDER_LABELS[g as Gender]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sport */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
                    {t('catalog.sportDiscipline')}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {sportsList.map((s) => (
                      <button
                        key={s.value}
                        onClick={() => updateFilter('sport', selectedSport === s.value ? null : s.value)}
                        className={`px-3 py-1.5 text-xs font-bold rounded-full border ${
                          selectedSport === s.value ? 'bg-black text-white' : 'border-border bg-bg-soft'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-border flex gap-3">
                <Button
                  onClick={clearAllFilters}
                  variant="outline"
                  className="flex-1"
                >
                  {t('catalog.clearAll')}
                </Button>
                <Button
                  onClick={() => setIsMobileFilterOpen(false)}
                  variant="default"
                  className="flex-1"
                >
                  {t('catalog.showingProducts', { count: totalCount })}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProductListingPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Đang tải danh mục...</div>}>
      <ProductListingContent />
    </Suspense>
  );
}
