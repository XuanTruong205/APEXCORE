'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { User, ShoppingBag, MapPin, Heart, Bell, ShieldCheck, LogOut } from 'lucide-react';
import { useAuthStore } from '../../stores/use-auth-store';
import { cn } from '../../lib/utils';

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoading = useAuthStore((s) => s.isLoading);
  const logout = useAuthStore((s) => s.logout);
  const isAdmin = useAuthStore((s) => s.isAdmin);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login?redirect=' + encodeURIComponent(pathname || '/account/profile'));
    }
  }, [isLoading, isAuthenticated, router, pathname]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="max-w-[1400px] mx-auto px-6 py-24 text-center text-xs text-foreground-muted">
        Đang xác thực tài khoản...
      </div>
    );
  }

  const navLinks = [
    { label: 'Thông tin hồ sơ', href: '/account/profile', icon: User },
    { label: 'Lịch sử đơn hàng', href: '/account/orders', icon: ShoppingBag },
    { label: 'Địa chỉ giao hàng', href: '/account/addresses', icon: MapPin },
    { label: 'Yêu thích & đã lưu', href: '/account/wishlist', icon: Heart },
    { label: 'Thông báo', href: '/account/notifications', icon: Bell },
  ];

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12 py-10 space-y-8">
      {/* Header Banner */}
      <div className="p-6 rounded-card bg-bg-secondary border border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-foreground-muted">
            BẢNG ĐIỀU KHIỂN TÀI KHOẢN
          </span>
          <h1 className="text-xl sm:text-2xl font-black uppercase text-foreground">
            {user?.fullName}
          </h1>
          <p className="text-xs text-foreground-muted">{user?.email}</p>
        </div>

        {isAdmin && (
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-zinc-800 transition-colors shadow-sm"
          >
            <ShieldCheck className="w-4 h-4" /> Trang quản trị
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Nav */}
        <aside className="lg:col-span-3 space-y-1">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-btn text-xs font-bold uppercase tracking-wider transition-colors',
                  isActive
                    ? 'bg-black text-white shadow-subtle'
                    : 'text-foreground-secondary hover:bg-bg-soft hover:text-black',
                )}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}

          <button
            onClick={() => {
              logout();
              router.push('/');
            }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-btn text-xs font-bold uppercase tracking-wider text-status-error hover:bg-surface-subtle transition-colors mt-4"
          >
            <LogOut className="w-4 h-4" />
            Đăng xuất
          </button>
        </aside>

        {/* Content Area */}
        <main className="lg:col-span-9">{children}</main>
      </div>
    </div>
  );
}
