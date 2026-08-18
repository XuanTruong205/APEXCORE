'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Bell, PackageCheck } from 'lucide-react';
import { NotificationType } from '@apexcore/types';
import { api } from '../../../lib/api-client';
import { formatDate } from '../../../lib/utils';
import { Skeleton } from '../../../components/ui/skeleton';

type Notification = {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  data?: { orderId?: string; orderNumber?: string } | null;
  createdAt: string | Date;
};

export default function AccountNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadNotifications() {
    setIsLoading(true);
    setError(null);
    const response = await api.get<Notification[]>('/notifications');
    if (response.success && response.data) {
      setNotifications(response.data);
    } else {
      setError(response.message || 'Không thể tải thông báo. Lịch sử đơn hàng vẫn có trạng thái cập nhật mới nhất.');
    }
    setIsLoading(false);
  }

  useEffect(() => {
    loadNotifications();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-xl font-black uppercase tracking-tight sm:text-2xl">Thông báo</h1>
          <p className="text-xs text-foreground-muted">Cập nhật về đơn hàng, thanh toán, giao hàng và đổi trả của bạn.</p>
        </div>
        {!isLoading && !error && notifications.length > 0 && (
          <span className="text-xs font-semibold text-foreground-muted">
            {notifications.filter((item) => !item.isRead).length} chưa đọc
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3" aria-label="Đang tải thông báo">
          {[1, 2, 3].map((item) => (
            <div key={item} className="rounded-card border border-border bg-surface p-5">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="mt-3 h-3 w-4/5" />
              <Skeleton className="mt-2 h-3 w-24" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-card border border-amber-200 bg-amber-50 p-6 text-amber-950" role="status">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 flex-none" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-black uppercase">Thông báo hiện tạm thời không khả dụng</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-amber-900">{error}</p>
              <div className="mt-4 flex flex-wrap gap-4 text-sm font-bold">
                <Link href="/account/orders" className="underline underline-offset-4">Xem lịch sử đơn hàng</Link>
                <button type="button" onClick={loadNotifications} className="underline underline-offset-4">Thử lại</button>
              </div>
            </div>
          </div>
        </div>
      ) : notifications.length === 0 ? (
        <div className="rounded-card border border-dashed border-border-strong bg-surface p-10 text-center">
          <Bell className="mx-auto h-7 w-7 text-foreground-muted" aria-hidden="true" />
          <h2 className="mt-3 text-sm font-black uppercase">Chưa có thông báo</h2>
          <p className="mt-1 text-xs text-foreground-muted">Các cập nhật đơn hàng và tài khoản sẽ hiển thị tại đây.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <article
              key={notification.id}
              className={`rounded-card border bg-surface p-5 ${notification.isRead ? 'border-border' : 'border-border-strong shadow-subtle'}`}
            >
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 flex-none items-center justify-center rounded-input bg-bg-soft">
                  <PackageCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h2 className="text-sm font-black">{notification.title}</h2>
                    <time className="text-[11px] text-foreground-muted" dateTime={new Date(notification.createdAt).toISOString()}>
                      {formatDate(notification.createdAt)}
                    </time>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-foreground-secondary">{notification.message}</p>
                  {notification.data?.orderId && (
                    <Link href={`/account/orders/${notification.data.orderId}`} className="mt-3 inline-block text-xs font-bold underline underline-offset-4">
                      Xem đơn hàng {notification.data.orderNumber ? `#${notification.data.orderNumber}` : ''}
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
