'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Search, User, Heart, ShoppingBag, Menu, ShieldCheck } from 'lucide-react';
import { useCartStore } from '../../stores/use-cart-store';
import { useWishlistStore } from '../../stores/use-wishlist-store';
import { useAuthStore } from '../../stores/use-auth-store';
import { useTranslation } from '../../stores/use-language-store';
import { MegaMenu } from './mega-menu';
import { SearchModal } from './search-modal';
import { MobileNav } from './mobile-nav';
import { cn } from '../../lib/utils';

export function Header() {
  const scrollSentinelRef = useRef<HTMLSpanElement>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const { t } = useTranslation();
  const itemCount = useCartStore((s) => s.itemCount);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAdmin = useAuthStore((s) => s.isAdmin);

  useEffect(() => {
    const sentinel = scrollSentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsScrolled(!entry.isIntersecting);
    });

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  const navItems = [
    { label: t('nav.men'), menuKey: 'MEN', href: '/products?gender=MEN', hasMega: true },
    { label: t('nav.women'), menuKey: 'WOMEN', href: '/products?gender=WOMEN', hasMega: true },
    { label: t('nav.shoes'), menuKey: 'SHOES', href: '/products?category=footwear', hasMega: true },
    { label: t('nav.sports'), menuKey: 'SPORTS', href: '/products', hasMega: true },
    { label: t('nav.accessories'), menuKey: 'ACCESSORIES', href: '/products?category=accessories', hasMega: false },
    { label: t('nav.newReleases'), menuKey: 'NEW', href: '/products?isNew=true', hasMega: false },
  ];

  return (
    <>
      <span
        ref={scrollSentinelRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-5 h-px w-px"
      />
      <header
        className={cn(
          'sticky top-0 left-0 right-0 z-40 w-full transition-all duration-300 border-b',
          isScrolled
            ? 'glass-header h-16 border-border shadow-subtle'
            : 'bg-surface h-20 border-transparent',
        )}
      >
        <div className="max-w-[1400px] h-full mx-auto px-4 sm:px-6 lg:px-12 flex items-center justify-between">
          {/* Mobile Menu Trigger & Logo */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileNavOpen(true)}
              aria-label="Mở menu điều hướng"
              className="lg:hidden p-1.5 -ml-1.5 text-foreground hover:bg-bg-soft rounded-input transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>

            <Link href="/" className="flex items-center gap-2 group">
              <span className="font-black text-xl sm:text-2xl tracking-tighter uppercase text-foreground group-hover:opacity-80 transition-opacity">
                APEX<span className="text-brand font-normal">CORE</span>
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8 h-full">
            {navItems.map((item) => (
              <div
                key={item.menuKey}
                onMouseEnter={() => (item.hasMega ? setActiveMenu(item.menuKey) : setActiveMenu(null))}
                className="h-full flex items-center"
              >
                <Link
                  href={item.href}
                  className={cn(
                    'text-xs xl:text-sm font-bold uppercase tracking-widest transition-colors duration-150 relative py-2',
                    activeMenu === item.menuKey
                      ? 'text-brand after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-brand'
                      : 'text-foreground-secondary hover:text-brand',
                  )}
                >
                  {item.label}
                </Link>
              </div>
            ))}
          </nav>

          {/* Actions & Utilities */}
          <div className="flex items-center gap-1 sm:gap-3">
            {/* Admin Dashboard Quick Link (if Admin) */}
            {isAdmin && (
              <Link
                href="/admin/dashboard"
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-zinc-900 text-white hover:bg-zinc-800 transition-all shadow-sm"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Quản trị
              </Link>
            )}

            {/* Search Trigger */}
            <button
              onClick={() => setIsSearchOpen(true)}
              aria-label="Tìm kiếm cửa hàng"
              className="min-w-[44px] min-h-[44px] p-2.5 rounded-full text-foreground hover:bg-brand-soft hover:text-brand transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Wishlist Link */}
            <Link
              href="/account/wishlist"
              aria-label="Danh sách yêu thích"
              className="min-w-[44px] min-h-[44px] p-2.5 rounded-full text-foreground hover:bg-brand-soft hover:text-brand transition-colors relative"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-brand text-white font-bold text-[10px] rounded-full flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* User Account */}
            <Link
              href={isAuthenticated ? '/account/profile' : '/login'}
              aria-label="Hồ sơ tài khoản"
              className="min-w-[44px] min-h-[44px] p-2.5 rounded-full text-foreground hover:bg-brand-soft hover:text-brand transition-colors flex items-center gap-1.5"
            >
              <User className="w-5 h-5" />
              {isAuthenticated && (
                <span className="hidden md:inline text-xs font-semibold max-w-[90px] truncate">
                  {user?.fullName.split(' ')[0]}
                </span>
              )}
            </Link>

            {/* Cart Drawer Trigger */}
            <button
              onClick={openDrawer}
              aria-label="Giỏ hàng"
              className="min-w-[44px] min-h-[44px] p-2.5 rounded-full text-foreground hover:bg-brand-soft hover:text-brand transition-colors relative"
            >
              <ShoppingBag className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-primary text-white font-bold text-[10px] rounded-full flex items-center justify-center animate-scale-in">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mega Menu Overlay */}
        <MegaMenu activeTab={activeMenu} onClose={() => setActiveMenu(null)} />
      </header>

      {/* Global Search Overlay */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      {/* Mobile Drawer Navigation */}
      <MobileNav isOpen={isMobileNavOpen} onClose={() => setIsMobileNavOpen(false)} />
    </>
  );
}
