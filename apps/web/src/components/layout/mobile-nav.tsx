'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { X, ChevronRight, User, ShoppingBag, Heart, ShieldCheck, LogOut } from 'lucide-react';
import { useAuthStore } from '../../stores/use-auth-store';
import { useWishlistStore } from '../../stores/use-wishlist-store';
import { useTranslation } from '../../stores/use-language-store';

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MobileNav({ isOpen, onClose }: MobileNavProps) {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const logout = useAuthStore((s) => s.logout);
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
      requestAnimationFrame(() => closeButtonRef.current?.focus());
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (isOpen) previousFocus?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const categories = [
    { label: t('nav.men'), href: '/products?gender=MEN' },
    { label: t('nav.women'), href: '/products?gender=WOMEN' },
    { label: 'Chạy bộ & Marathon', href: '/products?sport=RUNNING' },
    { label: 'Giày & phụ kiện bóng đá', href: '/products?sport=FOOTBALL' },
    { label: 'Giày & trang phục bóng rổ', href: '/products?sport=BASKETBALL' },
    { label: 'Đồ tập & thiết yếu cho phòng gym', href: '/products?sport=TRAINING' },
    { label: 'Phong cách thường ngày & đường phố', href: '/products?sport=LIFESTYLE' },
    { label: t('nav.accessories'), href: '/products?category=accessories' },
    { label: t('nav.newReleases'), href: '/products?isNew=true' },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden lg:hidden" role="presentation">
      {/* Backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-primary/50 backdrop-blur-sm transition-opacity duration-300 animate-fade-in"
      />

      <div className="fixed inset-y-0 left-0 max-w-full flex pr-12">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-navigation-title"
          className="w-screen max-w-sm bg-surface shadow-2xl flex flex-col justify-between animate-fade-in"
        >
          {/* Header */}
          <div className="p-5 border-b border-border flex items-center justify-between">
            <span id="mobile-navigation-title" className="font-black text-xl tracking-tighter uppercase text-foreground">
              APEX<span className="text-foreground-muted font-normal">CORE</span>
            </span>
            <button
              ref={closeButtonRef}
              onClick={onClose}
              aria-label="Đóng menu"
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-bg-soft text-foreground-secondary"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Nav Categories */}
          <div className="flex-1 overflow-y-auto p-5 divide-y divide-border">
            <div className="pb-4 space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-widest text-foreground-muted block px-3 mb-2">
                Khám phá môn thể thao
              </span>
              {categories.map((cat, idx) => (
                <Link
                  key={idx}
                  href={cat.href}
                  onClick={onClose}
                  className="flex items-center justify-between px-3 py-2.5 rounded-btn text-sm font-semibold text-foreground hover:bg-bg-soft transition-colors"
                >
                  {cat.label}
                  <ChevronRight className="w-4 h-4 text-foreground-muted" />
                </Link>
              ))}
            </div>

            {/* Account & Quick Actions */}
            <div className="pt-4 space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-widest text-foreground-muted block px-3 mb-2">
                Tài khoản & lối tắt
              </span>

              {isAuthenticated ? (
                <>
                  <Link
                    href="/account/profile"
                    onClick={onClose}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-btn text-sm font-semibold text-foreground hover:bg-bg-soft transition-colors"
                  >
                    <User className="w-4 h-4 text-foreground-secondary" />
                    {t('nav.myProfile')} ({user?.fullName})
                  </Link>

                  <Link
                    href="/account/orders"
                    onClick={onClose}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-btn text-sm font-semibold text-foreground hover:bg-bg-soft transition-colors"
                  >
                    <ShoppingBag className="w-4 h-4 text-foreground-secondary" />
                    {t('nav.orderHistory')}
                  </Link>

                  <Link
                    href="/account/wishlist"
                    onClick={onClose}
                    className="flex items-center justify-between px-3 py-2.5 rounded-btn text-sm font-semibold text-foreground hover:bg-bg-soft transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Heart className="w-4 h-4 text-foreground-secondary" />
                      {t('nav.wishlist')}
                    </div>
                    {wishlistCount > 0 && (
                      <span className="text-xs font-bold bg-brand text-white px-2 py-0.5 rounded-full">
                        {wishlistCount}
                      </span>
                    )}
                  </Link>

                  {isAdmin && (
                    <Link
                      href="/admin/dashboard"
                      onClick={onClose}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-btn text-sm font-bold text-foreground bg-zinc-100 hover:bg-zinc-200 transition-colors mt-2"
                    >
                      <ShieldCheck className="w-4 h-4 text-zinc-900" />
                      {t('nav.adminConsole')}
                    </Link>
                  )}

                  <button
                    onClick={() => {
                      logout();
                      onClose();
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-btn text-sm font-semibold text-status-error hover:bg-surface-subtle transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    {t('nav.signOut')}
                  </button>
                </>
              ) : (
                <div className="p-3 space-y-2">
                  <Link
                    href="/login"
                    onClick={onClose}
                    className="block w-full py-2.5 rounded-btn bg-primary text-white text-center text-sm font-bold hover:bg-primary-hover transition-colors"
                  >
                    {t('nav.signIn')}
                  </Link>
                  <Link
                    href="/register"
                    onClick={onClose}
                    className="block w-full py-2.5 rounded-btn border border-border text-center text-sm font-bold text-foreground hover:bg-bg-soft transition-colors"
                  >
                    {t('nav.register')}
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Footer Note */}
          <div className="p-5 border-t border-border bg-bg-secondary text-xs text-foreground-muted text-center">
            APEXCORE • Đồ thể thao được thiết kế chuẩn xác
          </div>
        </div>
      </div>
    </div>
  );
}
