'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  DollarSign,
  ShoppingBag,
  Users,
  AlertTriangle,
  ArrowUpRight,
  TrendingUp,
  ArrowRight,
} from 'lucide-react';
import { api } from '../../../lib/api-client';
import { formatVND, formatDate } from '../../../lib/utils';
import { Badge } from '../../../components/ui/badge';
import { Skeleton } from '../../../components/ui/skeleton';
import { ORDER_STATUS_LABELS } from '../../../lib/product-labels';

export default function AdminDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      setIsLoading(true);
      const res = await api.get<any>('/admin/dashboard');
      if (res.success && res.data) {
        setData(res.data);
      }
      setIsLoading(false);
    }
    loadDashboard();
  }, []);

  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-card" />
          ))}
        </div>
        <Skeleton className="h-72 rounded-card" />
      </div>
    );
  }

  const formatGrowth = (value: number) =>
    `${value > 0 ? '+' : ''}${value}% so với 30 ngày trước`;

  const statCards = [
    {
      title: 'Tổng doanh thu',
      value: formatVND(data.revenue),
      growth: formatGrowth(data.revenueGrowth),
      icon: DollarSign,
    },
    {
      title: 'Tổng đơn hàng',
      value: data.totalOrders,
      growth: formatGrowth(data.ordersGrowth),
      icon: ShoppingBag,
    },
    {
      title: 'Khách hàng đang hoạt động',
      value: data.totalCustomers,
      growth: formatGrowth(data.customersGrowth),
      icon: Users,
    },
    {
      title: 'Cảnh báo sắp hết hàng',
      value: data.lowStockCount,
      growth: 'Cần nhập thêm hàng',
      icon: AlertTriangle,
      isAlert: data.lowStockCount > 0,
    },
  ];

  const maxRevenue = Math.max(...data.revenueChart.map((c: any) => c.revenue), 1000000);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-foreground">
          TỔNG QUAN VẬN HÀNH
        </h1>
        <p className="text-xs text-foreground-muted">
          Chỉ số hiệu năng và hoạt động bán hàng theo thời gian thực.
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="p-5 rounded-card bg-surface border border-border space-y-2 flex flex-col justify-between"
            >
              <div className="flex justify-between items-start">
                <span className="text-[11px] font-bold uppercase tracking-wider text-foreground-muted">
                  {card.title}
                </span>
                <Icon className={`w-4 h-4 ${card.isAlert ? 'text-status-error' : 'text-foreground-secondary'}`} />
              </div>
              <div>
                <span className="text-xl sm:text-2xl font-black text-foreground">{card.value}</span>
                <span
                  className={`text-[11px] font-semibold block mt-0.5 ${
                    card.isAlert ? 'text-status-error' : 'text-status-success'
                  }`}
                >
                  {card.growth}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 14-Day Sales Velocity Chart */}
      <div className="p-6 rounded-card bg-surface border border-border space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Tốc độ bán hàng (14 ngày gần nhất)
            </h2>
            <p className="text-[11px] text-foreground-muted">Doanh thu quyết toán hằng ngày</p>
          </div>
          <span className="text-xs font-mono font-bold bg-bg-secondary px-2.5 py-1 rounded-full border border-border">
            Đơn trung bình: {formatVND(data.averageOrderValue)} ({formatGrowth(data.aovGrowth)})
          </span>
        </div>

        {/* Minimal Bar Chart */}
        <div className="h-48 flex items-end gap-2 pt-6 pb-2 border-b border-border">
          {data.revenueChart.map((bar: any, idx: number) => {
            const heightPct = Math.max(8, Math.round((bar.revenue / maxRevenue) * 100));
            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1 group relative">
                {/* Tooltip on hover */}
                <div className="absolute -top-8 bg-black text-white text-[10px] font-mono px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-20">
                  {formatVND(bar.revenue)} ({bar.orders} đơn hàng)
                </div>
                <div
                  className="w-full bg-zinc-900 group-hover:bg-zinc-700 transition-all rounded-t-sm"
                  style={{ height: `${heightPct}%` }}
                />
                <span className="text-[9px] font-mono text-foreground-muted truncate w-full text-center">
                  {bar.date}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Orders & Top Selling Products */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Orders Table */}
        <div className="lg:col-span-7 p-6 rounded-card bg-surface border border-border space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Đơn hàng gần đây
            </h3>
            <Link
              href="/admin/orders"
              className="text-xs font-bold text-foreground hover:underline flex items-center gap-1"
            >
              Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-border">
            {data.recentOrders?.map((order: any) => (
              <div key={order.id} className="py-3 flex justify-between items-center text-xs">
                <div>
                  <span className="font-mono font-bold text-foreground block">
                    #{order.orderNumber}
                  </span>
                  <span className="text-foreground-muted">{order.user?.fullName}</span>
                </div>
                <div className="text-right space-y-1">
                  <span className="font-black text-foreground block">
                    {formatVND(order.total)}
                  </span>
                  <Badge variant={order.status === 'DELIVERED' ? 'success' : 'secondary'}>
                    {ORDER_STATUS_LABELS[order.status as import('@apexcore/types').OrderStatus] || order.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Selling Products */}
        <div className="lg:col-span-5 p-6 rounded-card bg-surface border border-border space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Sản phẩm bán chạy
            </h3>
            <Link
              href="/admin/products"
              className="text-xs font-bold text-foreground hover:underline flex items-center gap-1"
            >
              Danh mục <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-border">
            {data.topProducts?.length === 0 ? (
              <div className="py-8 text-center text-xs text-foreground-muted">
                Hoạt động đơn hàng sẽ xếp hạng sản phẩm bán chạy tại đây.
              </div>
            ) : (
              data.topProducts?.map((p: any) => (
                <div key={p.id} className="py-3 flex items-center gap-3 text-xs">
                  <div className="relative w-10 h-10 rounded-input overflow-hidden bg-bg-secondary flex-shrink-0">
                    <Image src={p.image} alt={p.name} fill sizes="40px" className="object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="font-bold text-foreground truncate block">{p.name}</span>
                    <span className="text-foreground-muted text-[11px]">
                      Đã bán {p.salesCount} sản phẩm
                    </span>
                  </div>
                  <span className="font-bold text-foreground">{formatVND(p.revenue)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
