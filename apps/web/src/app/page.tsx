'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Zap, ShieldCheck, RefreshCw, Truck } from 'lucide-react';
import { api } from '../lib/api-client';
import { Product, Category, Brand } from '@apexcore/types';
import { ProductCard } from '../components/ui/product-card';
import { Button } from '../components/ui/button';
import { Skeleton } from '../components/ui/skeleton';
import { useTranslation } from '../stores/use-language-store';

export default function HomePage() {
  const { t } = useTranslation();
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [activeSportTab, setActiveSportTab] = useState<string>('RUNNING');
  const [sportProducts, setSportProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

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

  // Fetch sport tab products
  useEffect(() => {
    const controller = new AbortController();

    async function loadSportProducts() {
      const res = await api.get<Product[]>(`/products?sport=${activeSportTab}&limit=4`, {
        signal: controller.signal,
      });
      if (!controller.signal.aborted && res.success && res.data) {
        setSportProducts(res.data);
      }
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
    <div className="space-y-24 md:space-y-32">
      {/* -------------------------------------------------------------
          1. HERO SECTION
         ------------------------------------------------------------- */}
      <section className="relative w-full min-h-[85vh] flex items-center bg-zinc-950 overflow-hidden text-white">
        {/* Background Visual */}
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=1800&q=90"
            alt="Hiệu năng chạy marathon APEXCORE"
            fill
            priority
            className="object-cover object-center opacity-45 scale-100 transition-transform duration-1000 ease-out hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-[1400px] mx-auto px-6 sm:px-12 py-24 w-full">
          <div className="max-w-2xl space-y-6">
            <div className="apex-reveal inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-sm font-mono font-bold tracking-widest uppercase">
              <Zap className="w-3.5 h-3.5 text-white fill-white" />
              {t('home.heroTag')}
            </div>

            <h1 className="apex-reveal apex-reveal-delay-1 text-5xl sm:text-7xl lg:text-8xl font-black tracking-tighter uppercase leading-[0.95] text-white">
              {t('home.heroTitle1')} <br />
              <span className="text-zinc-400">{t('home.heroTitle2')}</span>
            </h1>

            <p className="apex-reveal apex-reveal-delay-2 text-lg sm:text-xl text-zinc-300 font-normal leading-relaxed max-w-lg">
              {t('home.heroDesc')}
            </p>

            <div className="apex-reveal apex-reveal-delay-3 flex flex-wrap items-center gap-4 pt-4">
              <Link href="/products?isNew=true">
                <Button size="lg" className="bg-white text-black hover:bg-zinc-200 gap-2 text-sm uppercase tracking-wider font-bold">
                  {t('home.shopNewArrivals')} <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/products">
                <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 hover:border-white text-sm uppercase tracking-wider font-bold">
                  {t('home.exploreCatalog')}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------
          2. FEATURED CATEGORIES
         ------------------------------------------------------------- */}
      <section className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4 mb-8">
          <div>
            <span className="text-xs font-mono font-bold tracking-widest text-foreground-muted uppercase">
              {t('home.discoverDiscipline')}
            </span>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight uppercase text-foreground mt-1">
              {t('home.featuredCategories')}
            </h2>
          </div>
          <Link
            href="/products"
            className="text-xs font-bold uppercase tracking-wider text-foreground hover:underline flex items-center gap-1"
          >
            {t('home.viewAllCategories')} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              className="group apex-interactive-card relative rounded-card overflow-hidden bg-bg-secondary aspect-[3/4] flex flex-col justify-end p-4 border border-border"
            >
              {category.image && (
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="relative z-10">
                <h3 className="text-sm sm:text-base font-bold text-white uppercase tracking-tight">
                  {category.name}
                </h3>
                <span className="text-[11px] font-medium text-zinc-300 flex items-center gap-1 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {t('home.exploreGear')} <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* -------------------------------------------------------------
          3. NEW ARRIVALS GRID
         ------------------------------------------------------------- */}
      <section className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4 mb-8">
          <div>
            <span className="text-xs font-mono font-bold tracking-widest text-foreground-muted uppercase">
              {t('home.freshProduction')}
            </span>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight uppercase text-foreground mt-1">
              {t('home.newArrivals')}
            </h2>
          </div>
          <Link
            href="/products?isNew=true"
            className="text-xs font-bold uppercase tracking-wider text-foreground hover:underline flex items-center gap-1"
          >
            {t('home.exploreAllNew')} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="w-full aspect-square rounded-card" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* -------------------------------------------------------------
          4. SHOP BY SPORT (Interactive Visual Tabs)
         ------------------------------------------------------------- */}
      <section className="bg-bg-secondary py-20 border-y border-border">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <span className="text-xs font-mono font-bold tracking-widest text-foreground-muted uppercase">
                {t('home.tailoredForSport')}
              </span>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight uppercase text-foreground mt-1">
                {t('home.shopByDiscipline')}
              </h2>
            </div>

            {/* Sport Tabs */}
            <div className="flex flex-wrap gap-2">
              {sportTabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveSportTab(tab.id)}
                  className={`min-h-[44px] px-5 py-2.5 rounded-full text-sm font-bold uppercase tracking-wider transition-all duration-200 ${
                    activeSportTab === tab.id
                      ? 'bg-black text-white shadow-sm'
                      : 'bg-surface text-foreground-secondary hover:text-black border border-border'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {sportProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------
          5. FEATURED CAMPAIGN (Editorial Split)
         ------------------------------------------------------------- */}
      <section className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <div className="relative rounded-card overflow-hidden bg-black text-white grid grid-cols-1 lg:grid-cols-12 min-h-[480px]">
          <div className="lg:col-span-6 p-8 sm:p-12 lg:p-16 flex flex-col justify-center space-y-6 z-10">
            <span className="text-xs font-mono font-bold tracking-widest text-zinc-400 uppercase">
              {t('home.carbonSeries')}
            </span>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tighter uppercase leading-[1.05]">
              {t('home.marathonGlory1')} <br />
              <span className="text-zinc-400">{t('home.marathonGlory2')}</span>
            </h2>
            <p className="text-sm sm:text-base text-zinc-300 max-w-md font-normal leading-relaxed">
              {t('home.carbonDesc')}
            </p>
            <div className="pt-2">
              <Link href="/products/apex-carbon-velocity-pro">
                <Button size="lg" className="bg-white text-black hover:bg-zinc-200 text-xs font-bold uppercase tracking-wider">
                  {t('home.discoverVelocity')}
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[300px] lg:min-h-full">
            <Image
              src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&q=85"
              alt="Apex Carbon Velocity Pro"
              fill
              className="object-cover object-center"
            />
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------
          6. BEST SELLERS
         ------------------------------------------------------------- */}
      <section className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4 mb-8">
          <div>
            <span className="text-xs font-mono font-bold tracking-widest text-foreground-muted uppercase">
              {t('home.highestRated')}
            </span>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight uppercase text-foreground mt-1">
              {t('home.bestSellers')}
            </h2>
          </div>
          <Link
            href="/products?sort=popular"
            className="text-xs font-bold uppercase tracking-wider text-foreground hover:underline flex items-center gap-1"
          >
            {t('home.exploreTopRated')} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* -------------------------------------------------------------
          7. SHOP BY BRAND (Minimalist Brand Grid)
         ------------------------------------------------------------- */}
      <section className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <div className="text-center max-w-xl mx-auto mb-10">
          <span className="text-xs font-mono font-bold tracking-widest text-foreground-muted uppercase">
            {t('home.authorizedPartners')}
          </span>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight uppercase text-foreground mt-1">
            {t('home.shopByBrand')}
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {brands.map((brand) => (
            <Link
              key={brand.id}
              href={`/products?brand=${brand.slug}`}
              className="group apex-interactive-card p-6 rounded-card border border-border bg-surface hover:border-black flex flex-col items-center justify-center text-center space-y-2"
            >
              <span className="text-base font-black uppercase tracking-wider text-foreground group-hover:scale-105 transition-transform">
                {brand.name}
              </span>
              <span className="text-[11px] font-medium text-foreground-muted">
                {brand.productCount ? `${brand.productCount} ${t('home.items')}` : t('home.exploreGear')}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* -------------------------------------------------------------
          8. TRUST PROMISES (4-Column Value Props)
         ------------------------------------------------------------- */}
      <section className="border-t border-border bg-surface py-16">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-card bg-bg-soft flex items-center justify-center flex-shrink-0 text-foreground">
                <Truck className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold uppercase text-foreground">
                  {t('home.freeShipping')}
                </h4>
                <p className="text-xs text-foreground-muted leading-relaxed">
                  {t('home.freeShippingDesc')}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-card bg-bg-soft flex items-center justify-center flex-shrink-0 text-foreground">
                <RefreshCw className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold uppercase text-foreground">
                  {t('home.returnGuarantee')}
                </h4>
                <p className="text-xs text-foreground-muted leading-relaxed">
                  {t('home.returnGuaranteeDesc')}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-card bg-bg-soft flex items-center justify-center flex-shrink-0 text-foreground">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold uppercase text-foreground">
                  {t('home.authenticGear')}
                </h4>
                <p className="text-xs text-foreground-muted leading-relaxed">
                  {t('home.authenticGearDesc')}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-card bg-bg-soft flex items-center justify-center flex-shrink-0 text-foreground">
                <Zap className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold uppercase text-foreground">
                  {t('home.athleteSupport')}
                </h4>
                <p className="text-xs text-foreground-muted leading-relaxed">
                  {t('home.athleteSupportDesc')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
