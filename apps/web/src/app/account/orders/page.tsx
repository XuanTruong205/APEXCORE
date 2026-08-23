'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShoppingBag, ArrowRight, Clock, Truck, CheckCircle2, XCircle } from 'lucide-react';
import { api } from '../../../lib/api-client';
import { Order, OrderStatus } from '@apexcore/types';
import { formatVND, formatDate } from '../../../lib/utils';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS } from '../../../lib/product-labels';

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadOrders() {
      setIsLoading(true);
      const res = await api.get<Order[]>('/orders');
      if (res.success && res.data) {
        setOrders(res.data);
      }
      setIsLoading(false);
    }
    loadOrders();
  }, []);

  const getStatusBadgeVariant = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.DELIVERED:
      case OrderStatus.COMPLETED:
        return 'success';
      case OrderStatus.CANCELLED:
      case OrderStatus.REFUNDED:
        return 'danger';
      case OrderStatus.SHIPPING:
      case OrderStatus.READY_TO_SHIP:
        return 'default';
      default:
        return 'secondary';
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-36 rounded-card bg-bg-secondary animate-pulse" />
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="p-12 rounded-card border border-border bg-surface text-center space-y-4">
        <div className="w-14 h-14 rounded-full bg-bg-soft mx-auto flex items-center justify-center">
          <ShoppingBag className="w-7 h-7 text-foreground-muted" />
        </div>
        <h3 className="text-base font-bold uppercase text-foreground">Chưa có đơn hàng</h3>
        <p className="text-xs text-foreground-muted max-w-xs mx-auto">
          Bạn chưa đặt đơn hàng nào tại APEXCORE. Hãy khám phá các sản phẩm thể thao hiệu năng cao ngay hôm nay.
        </p>
        <Link href="/products">
          <Button size="md" className="text-xs uppercase font-bold tracking-wider">
            Khám phá sản phẩm
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-bold uppercase tracking-wider text-foreground">
          Lịch sử đơn hàng ({orders.length})
        </h2>
        <p className="text-xs text-foreground-muted">
          Theo dõi trạng thái xử lý, xem hóa đơn và gửi yêu cầu đổi trả.
        </p>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order.id}
            className="p-6 rounded-card border border-border bg-surface hover:border-black transition-all space-y-4"
          >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-3 border-b border-border text-xs">
              <div className="flex items-center gap-3">
                <span className="font-mono font-bold text-sm text-foreground">
                  #{order.orderNumber}
                </span>
                <span className="text-foreground-muted">{formatDate(order.createdAt)}</span>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={getStatusBadgeVariant(order.status)}>
                  {ORDER_STATUS_LABELS[order.status]}
                </Badge>
                <span className="font-black text-sm text-foreground">
                  {formatVND(order.total)}
                </span>
              </div>
            </div>

            {/* Items previews */}
            <div className="flex items-center gap-3 overflow-x-auto py-2">
              {order.items?.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 bg-bg-secondary p-2 rounded-card border border-border flex-shrink-0"
                >
                  <div className="relative w-12 h-12 rounded-input overflow-hidden bg-white flex-shrink-0">
                      <Image
                        src={item.image}
                        alt={item.productName}
                        fill
                        sizes="48px"
                        className="object-cover object-center"
                    />
                  </div>
                  <div className="text-xs pr-2">
                    <p className="font-bold text-foreground max-w-[140px] truncate">
                      {item.productName}
                    </p>
                    <p className="text-foreground-muted text-[11px]">
                      {item.sizeName} • Số lượng: {item.quantity}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-2">
              <span className="text-xs text-foreground-muted">
                Thanh toán: {PAYMENT_METHOD_LABELS[order.paymentMethod]} ({PAYMENT_STATUS_LABELS[order.paymentStatus]})
              </span>
              <Link href={`/account/orders/${order.id}`}>
                <Button variant="outline" size="sm" className="text-xs uppercase font-bold tracking-wider gap-1.5">
                  Xem tiến trình & hóa đơn <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
