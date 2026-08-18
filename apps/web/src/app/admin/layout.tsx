'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingBag,
  Users,
  Tag,
  Star,
  RotateCcw,
  ArrowLeft,
  ShieldCheck,
  LogOut,
} from 'lucide-react';
import { useAuthStore } from '../../stores/use-auth-store';
import { cn } from '../../lib/utils';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const isLoading = useAuthStore((s) => s.isLoading);
  const logout = useAuthStore((s) => s.logout);

  useEffect(() => {
    if (!isLoading && !isAdmin) {
      router.push('/login?redirect=/admin/dashboard');
    }
  }, [isLoading, isAdmin, router]);

  if (isLoading || !isAdmin) {
    return (
      <div className="max-w-[1400px] mx-auto px-6 py-24 text-center text-xs text-foreground-muted">
        Đang xác minh thông tin quản trị viên...
      </div>
    );
  }

  const navItems = [
    { label: 'Tổng quan', href: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Sản phẩm & biến thể', href: '/admin/products', icon: Package },
    { label: 'Tồn kho', href: '/admin/inventory', icon: Boxes },
    { label: 'Đơn hàng & giao vận', href: '/admin/orders', icon: ShoppingBag },
    { label: 'Đổi trả & hoàn tiền', href: '/admin/returns', icon: RotateCcw },
    { label: 'Khách hàng', href: '/admin/customers', icon: Users },
    { label: 'Mã giảm giá', href: '/admin/coupons', icon: Tag },
    { label: 'Đánh giá & phản hồi', href: '/admin/reviews', icon: Star },
  ];

  return (
    <div className="min-h-screen bg-bg-secondary flex flex-col">
      {/* Top Admin Bar */}
      <header className="h-14 bg-zinc-950 text-white px-6 flex items-center justify-between border-b border-zinc-800 sticky top-0 z-40">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 text-xs font-bold text-zinc-400 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" /> Quay lại cửa hàng
          </Link>
          <span className="h-4 w-px bg-zinc-800" />
          <span className="font-mono font-bold text-xs uppercase tracking-widest text-zinc-300">
            APEXCORE QUẢN TRỊ VẬN HÀNH
          </span>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <span className="text-zinc-400">
            Đăng nhập với <strong className="text-white">{user?.fullName}</strong> ({user?.role})
          </span>
          <button
            onClick={() => {
              logout();
              router.push('/');
            }}
            className="text-status-error hover:underline flex items-center gap-1 font-bold"
          >
            <LogOut className="w-3.5 h-3.5" /> Thoát
          </button>
        </div>
      </header>

      <div className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-12 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar */}
        <aside className="lg:col-span-3 space-y-1">
          <div className="p-4 rounded-card bg-surface border border-border mb-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-foreground">
              <ShieldCheck className="w-4 h-4 text-black" />
              Trung tâm quản trị
            </div>
            <p className="text-[11px] text-foreground-muted mt-1">
              Vận hành cửa hàng & kiểm soát tồn kho
            </p>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-4 py-2.5 rounded-btn text-xs font-bold uppercase tracking-wider transition-colors',
                    isActive
                      ? 'bg-black text-white shadow-subtle'
                      : 'text-foreground-secondary hover:bg-surface hover:text-black border border-transparent hover:border-border',
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Admin Content View */}
        <main className="lg:col-span-9">{children}</main>
      </div>
    </div>
  );
}
