'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Truck,
  ShieldCheck,
  RotateCcw,
  AlertTriangle,
  XCircle,
} from 'lucide-react';
import { api } from '../../../../lib/api-client';
import { Order, OrderStatus } from '@apexcore/types';
import { formatVND, formatDate, cn } from '../../../../lib/utils';
import { Badge } from '../../../../components/ui/badge';
import { Button } from '../../../../components/ui/button';
import { toast } from 'sonner';

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params?.id as string;

  const [order, setOrder] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

  useEffect(() => {
    async function loadOrder() {
      if (!orderId) return;
      setIsLoading(true);
      const res = await api.get<Order>(`/orders/${orderId}`);
      if (res.success && res.data) {
        setOrder(res.data);
      } else {
        toast.error('Order not found');
        router.push('/account/orders');
      }
      setIsLoading(false);
    }
    loadOrder();
  }, [orderId, router]);

  const handleCancelOrder = async () => {
    if (!cancelReason.trim()) {
      toast.error('Please enter a cancellation reason');
      return;
    }

    setIsCancelling(true);
    try {
      const res = await api.patch<Order>(`/orders/${orderId}/cancel`, {
        reason: cancelReason,
      });

      if (res.success && res.data) {
        toast.success('Order cancelled successfully. Stock has been restored.');
        setOrder(res.data);
        setIsCancelModalOpen(false);
      } else {
        toast.error(res.message || 'Failed to cancel order');
      }
    } finally {
      setIsCancelling(false);
    }
  };

  if (isLoading || !order) {
    return <div className="p-16 text-center text-xs text-foreground-muted">Loading order details...</div>;
  }

  const steps = [
    { key: OrderStatus.PENDING, label: 'Order Placed' },
    { key: OrderStatus.CONFIRMED, label: 'Confirmed' },
    { key: OrderStatus.PROCESSING, label: 'Processing' },
    { key: OrderStatus.READY_TO_SHIP, label: 'Packed' },
    { key: OrderStatus.SHIPPING, label: 'In Transit' },
    { key: OrderStatus.DELIVERED, label: 'Delivered' },
  ];

  const currentStepIdx = steps.findIndex((s) => s.key === order.status);
  const isCancelled = order.status === OrderStatus.CANCELLED;
  const canCancel = order.status === OrderStatus.PENDING || order.status === OrderStatus.CONFIRMED;

  return (
    <div className="space-y-8">
      {/* Top Header & Back */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <Link
            href="/account/orders"
            className="text-xs font-bold text-foreground-muted hover:text-black flex items-center gap-1.5 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Orders
          </Link>
          <h1 className="text-xl sm:text-2xl font-black uppercase text-foreground">
            Order #{order.orderNumber}
          </h1>
          <p className="text-xs text-foreground-muted mt-0.5">
            Placed on {formatDate(order.createdAt)} • Payment: {order.paymentMethod}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {canCancel && (
            <Button
              onClick={() => setIsCancelModalOpen(true)}
              variant="outline"
              size="sm"
              className="text-xs font-bold text-status-error border-red-200 hover:bg-red-50 uppercase"
            >
              Cancel Order
            </Button>
          )}
        </div>
      </div>

      {/* Visual Tracking Progress Bar */}
      <div className="p-6 rounded-card border border-border bg-surface space-y-6">
        <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">
          Fulfillment Timeline
        </h2>

        {isCancelled ? (
          <div className="p-4 rounded-card bg-red-50 border border-red-200 flex items-center gap-3 text-status-error text-xs font-bold">
            <XCircle className="w-5 h-5 flex-shrink-0" />
            <span>This order was cancelled. {order.note}</span>
          </div>
        ) : (
          <div className="grid grid-cols-6 gap-2">
            {steps.map((step, idx) => {
              const isPast = idx < currentStepIdx;
              const isCurrent = idx === currentStepIdx;

              return (
                <div key={step.key} className="text-center space-y-2">
                  <div
                    className={cn(
                      'h-2 rounded-full transition-all',
                      isPast
                        ? 'bg-status-success'
                        : isCurrent
                          ? 'bg-black animate-pulse'
                          : 'bg-zinc-200',
                    )}
                  />
                  <span
                    className={cn(
                      'text-[10px] sm:text-xs block font-bold uppercase truncate',
                      isCurrent ? 'text-black' : isPast ? 'text-status-success' : 'text-zinc-400',
                    )}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {order.shipment && (
          <div className="pt-4 border-t border-border flex flex-col sm:flex-row justify-between text-xs text-foreground-secondary gap-2">
            <div>
              <span className="text-foreground-muted font-medium">Carrier: </span>
              <span className="font-bold text-foreground">{order.shipment.carrier}</span>
            </div>
            <div>
              <span className="text-foreground-muted font-medium">Tracking #: </span>
              <span className="font-mono font-bold text-foreground">{order.shipment.trackingNumber}</span>
            </div>
          </div>
        )}
      </div>

      {/* Order Items Snapshot & Shipping Address */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Items Snapshot */}
        <div className="lg:col-span-8 p-6 rounded-card border border-border bg-surface space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
            Purchased Items ({order.items.length})
          </h3>

          <div className="divide-y divide-border">
            {order.items.map((item: any) => (
              <div key={item.id} className="py-4 flex gap-4">
                <div className="relative w-16 h-16 rounded-input overflow-hidden bg-bg-secondary flex-shrink-0">
                  <Image
                    src={item.image}
                    alt={item.productName}
                    fill
                    className="object-cover object-center"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-foreground truncate">{item.productName}</h4>
                  <p className="text-xs text-foreground-muted mt-0.5">
                    SKU: {item.sku} • {item.colorName} • {item.sizeName}
                  </p>
                  <p className="text-xs text-foreground-secondary mt-1">
                    {formatVND(item.unitPrice)} × {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-bold text-foreground">
                  {formatVND(item.subtotal)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Address & Invoice Breakdown */}
        <div className="lg:col-span-4 space-y-6">
          {/* Shipping Address */}
          <div className="p-6 rounded-card border border-border bg-surface space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Delivery Address
            </h3>
            <div className="text-xs text-foreground-secondary leading-relaxed">
              <p className="font-bold text-foreground">{order.shippingAddress.fullName}</p>
              <p>{order.shippingAddress.phone}</p>
              <p className="mt-1">
                {order.shippingAddress.addressLine}, {order.shippingAddress.ward},{' '}
                {order.shippingAddress.district}, {order.shippingAddress.province}
              </p>
            </div>
          </div>

          {/* Invoice Summary */}
          <div className="p-6 rounded-card border border-border bg-bg-secondary space-y-3 text-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Payment Summary
            </h3>
            <div className="space-y-2 pt-2 border-t border-border">
              <div className="flex justify-between text-foreground-secondary">
                <span>Subtotal</span>
                <span className="font-semibold text-foreground">{formatVND(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-status-success font-semibold">
                  <span>Discount ({order.couponCode || 'Promo'})</span>
                  <span>-{formatVND(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-foreground-secondary">
                <span>Shipping Fee</span>
                <span className="font-semibold text-foreground">
                  {order.shippingFee === 0 ? 'FREE' : formatVND(order.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-border text-sm">
                <span className="font-bold text-foreground">Grand Total</span>
                <span className="text-xl font-black text-foreground">{formatVND(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cancel Order Modal */}
      {isCancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setIsCancelModalOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-md bg-surface rounded-modal p-6 shadow-modal border border-border space-y-4">
            <div className="flex items-center gap-2 text-status-error font-bold uppercase text-sm">
              <AlertTriangle className="w-5 h-5" /> Cancel Order #{order.orderNumber}
            </div>
            <p className="text-xs text-foreground-muted">
              Are you sure you want to cancel this order? Stock will be restored and any active reservations released.
            </p>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider block mb-1">
                Reason for cancellation
              </label>
              <textarea
                required
                rows={3}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g. Ordered incorrect size, changed my mind"
                className="w-full p-3 text-xs font-medium rounded-input border border-border bg-surface focus:outline-none focus:border-black"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setIsCancelModalOpen(false)}>
                Back
              </Button>
              <Button
                variant="danger"
                isLoading={isCancelling}
                onClick={handleCancelOrder}
                className="text-xs uppercase font-bold"
              >
                Confirm Cancellation
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
