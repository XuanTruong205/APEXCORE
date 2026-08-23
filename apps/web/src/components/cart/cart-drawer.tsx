'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCartStore } from '../../stores/use-cart-store';
import { formatVND } from '../../lib/utils';
import { Button } from '../ui/button';
import { toast } from 'sonner';

export function CartDrawer() {
  const isDrawerOpen = useCartStore((s) => s.isDrawerOpen);
  const closeDrawer = useCartStore((s) => s.closeDrawer);
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.subtotal);
  const itemCount = useCartStore((s) => s.itemCount);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  const drawerRef = useRef<HTMLDivElement>(null);
  const [pendingItemId, setPendingItemId] = useState<string | null>(null);

  const handleQuantityChange = async (
    itemId: string,
    nextQuantity: number,
    productName: string,
  ) => {
    setPendingItemId(itemId);
    const response = nextQuantity < 1
      ? await removeItem(itemId)
      : await updateQuantity(itemId, nextQuantity);
    setPendingItemId(null);

    if (response.success) {
      toast.success(nextQuantity < 1 ? `Đã xóa ${productName} khỏi giỏ hàng` : `Đã cập nhật số lượng ${productName}`);
    } else {
      toast.error(response.message || 'Không thể cập nhật giỏ hàng');
    }
  };

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    if (isDrawerOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const freeShippingThreshold = 500000;
  const progressToFreeShipping = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="presentation">
      {/* Backdrop */}
      <div
        onClick={closeDrawer}
        aria-hidden="true"
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300 animate-fade-in"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
          className="w-screen max-w-md bg-surface shadow-2xl flex flex-col justify-between animate-fade-in"
        >
          {/* Header */}
          <div className="p-6 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5" />
              <h2 id="cart-drawer-title" className="text-base font-bold uppercase tracking-wider text-foreground">
                Giỏ hàng ({itemCount})
              </h2>
            </div>
            <button
              onClick={closeDrawer}
              aria-label="Đóng giỏ hàng"
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-bg-soft transition-colors"
            >
              <X className="w-5 h-5 text-foreground-secondary" />
            </button>
          </div>

          {/* Free Shipping Progress Bar */}
          <div className="bg-bg-secondary px-6 py-3 border-b border-border">
            <div className="flex justify-between items-center text-xs font-semibold text-foreground mb-1.5">
              <span>
                {remainingForFreeShipping === 0
                  ? '🎉 Bạn đã được MIỄN PHÍ giao hàng tiêu chuẩn!'
                  : `Mua thêm ${formatVND(remainingForFreeShipping)} để được MIỄN PHÍ giao hàng`}
              </span>
              <span>{progressToFreeShipping}%</span>
            </div>
            <div className="w-full bg-zinc-200 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-black h-full transition-all duration-500 rounded-full"
                style={{ width: `${progressToFreeShipping}%` }}
              />
            </div>
          </div>

          {/* Items List */}
          <div className="flex-1 overflow-y-auto p-6 divide-y divide-border">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-16 h-16 rounded-full bg-bg-soft flex items-center justify-center mb-4">
                  <ShoppingBag className="w-8 h-8 text-foreground-muted" />
                </div>
                <h3 className="text-base font-bold text-foreground mb-1">
                  Giỏ hàng của bạn đang trống
                </h3>
                <p className="text-xs text-foreground-muted max-w-xs mb-6">
                  Khám phá các mẫu giày, trang phục và dụng cụ tập luyện hiệu năng cao mới nhất.
                </p>
                <Button onClick={closeDrawer} variant="default" size="md">
                  Khám phá sản phẩm
                </Button>
              </div>
            ) : (
              items.map((item) => {
                const unitPrice =
                  item.variant.priceOverride ??
                  item.variant.product.salePrice ??
                  item.variant.product.basePrice;
                const image =
                  item.variant.product.images[0]?.url ||
                  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80';

                return (
                  <div key={item.id} className="py-4 flex gap-4">
                    <Link
                      href={`/products/${item.variant.product.slug}`}
                      onClick={closeDrawer}
                      className="relative w-20 h-20 rounded-card overflow-hidden bg-bg-secondary flex-shrink-0"
                    >
                        <Image
                          src={image}
                          alt={item.variant.product.name}
                          fill
                          sizes="80px"
                          className="object-cover object-center"
                      />
                    </Link>

                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start gap-2">
                          <Link
                            href={`/products/${item.variant.product.slug}`}
                            onClick={closeDrawer}
                            className="text-sm font-bold text-foreground line-clamp-1 hover:underline"
                          >
                            {item.variant.product.name}
                          </Link>
                          <span className="text-sm font-bold text-foreground">
                            {formatVND(unitPrice * item.quantity)}
                          </span>
                        </div>
                        <p className="text-xs text-foreground-muted mt-0.5">
                          {item.variant.color.name} • {item.variant.size.name}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        {/* Quantity Controls */}
                        <div className="flex items-center border border-border rounded-input bg-surface">
                          <button
                            onClick={() => handleQuantityChange(item.id, item.quantity - 1, item.variant.product.name)}
                            disabled={pendingItemId === item.id}
                            aria-label={`Giảm số lượng ${item.variant.product.name}`}
                            className="w-7 h-7 flex items-center justify-center hover:bg-bg-soft text-foreground disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-xs font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleQuantityChange(item.id, item.quantity + 1, item.variant.product.name)}
                            disabled={pendingItemId === item.id}
                            aria-label={`Tăng số lượng ${item.variant.product.name}`}
                            className="w-7 h-7 flex items-center justify-center hover:bg-bg-soft text-foreground disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Remove */}
                        <button
                          onClick={() => handleQuantityChange(item.id, 0, item.variant.product.name)}
                          disabled={pendingItemId === item.id}
                          aria-label="Xóa sản phẩm"
                          className="text-foreground-muted hover:text-status-error transition-colors p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer & Checkout CTAs */}
          {items.length > 0 && (
            <div className="p-6 border-t border-border bg-surface space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-foreground-secondary">Tạm tính</span>
                  <span className="font-bold text-foreground">{formatVND(subtotal)}</span>
                </div>
                <div className="flex justify-between items-center text-xs text-foreground-muted">
                  <span>Phí vận chuyển & thuế</span>
                  <span>Tính khi thanh toán</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <Link href="/cart" onClick={closeDrawer}>
                  <Button variant="outline" className="w-full">
                    Xem giỏ hàng
                  </Button>
                </Link>
                <Link href="/checkout" onClick={closeDrawer}>
                  <Button variant="default" className="w-full gap-2">
                    Thanh toán <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
