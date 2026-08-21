'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, RefreshCw, ShieldCheck, Truck, Zap } from 'lucide-react';
import { Brand, Category, Product } from '@apexcore/types';
import { api } from '../lib/api-client';
import { Button } from '../components/ui/button';
import { CinematicHero } from '../components/home/cinematic-hero';
import { HologramSurface } from '../components/ui/hologram-surface';
import { ProductCard } from '../components/ui/product-card';
import { Skeleton } from '../components/ui/skeleton';
import { useTranslation } from '../stores/use-language-store';

function getCategoryLayout(index: number) {
  const layouts = [
    'md:col-span-2 md:row-span-2',
    'md:col-span-2',
    'md:col-span-1',
    'md:col-span-1',
    'md:col-span-2',
    'md:col-span-2',
  ];

  return layouts[index] || 'md:col-span-1';
}

function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-4">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="space-y-3">
          <Skeleton className="aspect-[4/4.35] w-full rounded-card" />
          <Skeleton className="h-3 w-2/5" />
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ))}
    </div>
  );
}

export default function HomePage() {
  const { t } = useTranslation();
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [activeSportTab, setActiveSportTab] = useState('RUNNING');
  const [sportProducts, setSportProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSportLoading, setIsSportLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadHomeData() {
      setIsLoading(true);
      try {
        const [newRes, bestRes, catRes, brandRes] = await Promise.all([
          api.get<Product[]>('/products?isNew=true&limit=8', { signal: controller.signal }),
          api.get<Product[]>('/products?sort=rating&limit=4', { signal: controller.signal }),
          api.get<Category[]>('/categories', { signal: controller.signal }),
          api.get<Brand[]>('/brands', { signal: controller.signal }),
        ]);

        if (controller.signal.aborted) return;
        if (newRes.success && newRes.data) setNewArrivals(newRes.data);
        if (bestRes.success && bestRes.data) setBestSellers(bestRes.data);
        if (catRes.success && catRes.data) setCategories(catRes.data);
        if (brandRes.success && brandRes.data) setBrands(brandRes.data);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    loadHomeData();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSportProducts() {
      setIsSportLoading(true);
      const response = await api.get<Product[]>(`/products?sport=${activeSportTab}&limit=4`, {
        signal: controller.signal,
      });

      if (!controller.signal.aborted && response.success && response.data) {
        setSportProducts(response.data);
      }
      if (!controller.signal.aborted) setIsSportLoading(false);
    }

    loadSportProducts();
    return () => controller.abort();
  }, [activeSportTab]);

  const sportTabs = [
    { id: 'RUNNING', label: 'Chạy bộ & Marathon' },
    { id: 'FOOTBALL', label: 'Bóng đá' },
    { id: 'BASKETBALL', label: 'Bóng rổ' },
    { id: 'TRAINING', label: 'Gym & tập luyện' },
    { id: 'LIFESTYLE', label: 'Phong cách thường ngày' },
  ];

  return (
    <div className="overflow-hidden pb-4">
      <CinematicHero />

      <section className="mx-auto max-w-[1400px] px-4 py-20 sm:px-6 lg:px-12 lg:py-28">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="section-title">{t('home.featuredCategories')}</h2>
            <p className="mt-3 max-w-md text-base leading-relaxed text-foreground-secondary">
              Chọn đúng bộ môn để tìm nhanh trang bị phù hợp với cách bạn vận động.
            </p>
          </div>
          <Link href="/products" className="inline-flex items-center gap-2 text-sm font-bold text-foreground transition-colors hover:text-brand">
            {t('home.viewAllCategories')} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 md:auto-rows-[180px] md:grid-cols-4 md:gap-4 lg:auto-rows-[205px]">
          {categories.map((category, index) => (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              className={`group apex-interactive-card flex min-h-[210px] flex-col overflow-hidden rounded-card border border-border bg-surface md:min-h-0 ${getCategoryLayout(index)}`}
            >
              <div className="fera-sheen relative min-h-0 flex-1 bg-bg-secondary">
                {category.image && (
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    sizes="(max-width: 768px) 50vw, (max-width: 1280px) 25vw, 320px"
                    className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                )}
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                <h3 className="min-w-0 text-sm font-bold uppercase tracking-tight text-foreground sm:text-base">{category.name}</h3>
                <ArrowRight className="h-4 w-4 shrink-0 text-brand transition-transform duration-200 group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-4 pb-20 sm:px-6 lg:px-12 lg:pb-28">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="section-kicker">{t('home.freshProduction')}</span>
            <h2 className="section-title mt-3">{t('home.newArrivals')}</h2>
          </div>
          <Link href="/products?isNew=true" className="inline-flex items-center gap-2 text-sm font-bold text-foreground transition-colors hover:text-brand">
            {t('home.exploreAllNew')} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {isLoading ? (
          <ProductGridSkeleton count={8} />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {newArrivals.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        )}
      </section>

      <section className="border-y border-border bg-bg-secondary">
        <div className="mx-auto max-w-[1400px] px-4 py-20 sm:px-6 lg:px-12 lg:py-28">
          <div className="mb-9 max-w-2xl">
            <h2 className="section-title">{t('home.shopByDiscipline')}</h2>
            <p className="mt-3 text-base leading-relaxed text-foreground-secondary">
              Khám phá các lựa chọn được lọc theo từng mục tiêu tập luyện.
            </p>
          </div>

          <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Chọn bộ môn thể thao">
            {sportTabs.map((tab) => {
              const isActive = activeSportTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveSportTab(tab.id)}
                  className={`min-h-[44px] rounded-full px-5 py-2 text-sm font-bold transition-colors ${
                    isActive
                      ? 'bg-brand text-white shadow-subtle'
                      : 'border border-border-strong bg-surface text-foreground-secondary hover:border-brand hover:text-brand'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {isSportLoading ? (
            <ProductGridSkeleton />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-4">
              {sportProducts.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-4 py-20 sm:px-6 lg:px-12 lg:py-28">
        <div className="grid overflow-hidden rounded-card border border-border bg-surface lg:grid-cols-2">
          <HologramSurface className="order-1 min-h-[320px] bg-bg-secondary lg:order-2 lg:min-h-[560px]">
            <Image
              src="/images/carbon-velocity-v1.png"
              alt="Apex Carbon Velocity Pro"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="fera-hologram-media object-cover object-center"
            />
          </HologramSurface>
          <div className="order-2 flex flex-col justify-center p-8 sm:p-12 lg:order-1 lg:p-16">
            <span className="section-kicker">{t('home.carbonSeries')}</span>
            <h2 className="mt-4 max-w-md text-4xl font-black uppercase leading-[0.98] tracking-[-0.055em] text-foreground sm:text-5xl">
              {t('home.marathonGlory1')} <span className="text-brand">{t('home.marathonGlory2')}</span>
            </h2>
            <p className="mt-6 max-w-md text-base leading-relaxed text-foreground-secondary">
              {t('home.carbonDesc')}
            </p>
            <div className="mt-8">
              <Link href="/products/apex-carbon-velocity-pro">
                <Button size="lg" className="gap-2 font-bold uppercase tracking-wide">
                  {t('home.discoverVelocity')} <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-4 pb-20 sm:px-6 lg:px-12 lg:pb-28">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="section-title">{t('home.bestSellers')}</h2>
            <p className="mt-3 text-base leading-relaxed text-foreground-secondary">Được vận động viên và người tập luyện yêu thích nhất.</p>
          </div>
          <Link href="/products?sort=popular" className="inline-flex items-center gap-2 text-sm font-bold text-foreground transition-colors hover:text-brand">
            {t('home.exploreTopRated')} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {isLoading ? (
          <ProductGridSkeleton />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-4">
            {bestSellers.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-[1400px] border-t border-border px-4 py-20 sm:px-6 lg:px-12 lg:py-24">
        <div className="max-w-2xl">
          <h2 className="section-title">{t('home.shopByBrand')}</h2>
          <p className="mt-3 text-base leading-relaxed text-foreground-secondary">Khám phá bộ sưu tập từ các thương hiệu thể thao được phân phối chính hãng.</p>
        </div>
        <div className="mt-9 grid grid-cols-2 border-l border-t border-border sm:grid-cols-3 lg:grid-cols-6">
          {brands.map((brand) => (
            <Link
              key={brand.id}
              href={`/products?brand=${brand.slug}`}
              className="group flex min-h-28 items-center justify-center border-b border-r border-border bg-surface px-4 text-center transition-colors hover:bg-brand-soft"
            >
              <span className="text-base font-black uppercase tracking-tight text-foreground transition-colors group-hover:text-brand">
                {brand.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-bg-secondary">
        <div className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-12 lg:py-20">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
            {[
              { icon: Truck, title: t('home.freeShipping'), description: t('home.freeShippingDesc') },
              { icon: RefreshCw, title: t('home.returnGuarantee'), description: t('home.returnGuaranteeDesc') },
              { icon: ShieldCheck, title: t('home.authenticGear'), description: t('home.authenticGearDesc') },
              { icon: Zap, title: t('home.athleteSupport'), description: t('home.athleteSupportDesc') },
            ].map(({ icon: Icon, title, description }, index) => (
              <div key={title} className={`flex gap-4 ${index > 0 ? 'lg:border-l lg:border-border lg:pl-8' : ''} ${index < 3 ? 'lg:pr-8' : ''}`}>
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-input bg-brand-soft text-brand">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-foreground">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-foreground-secondary">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
