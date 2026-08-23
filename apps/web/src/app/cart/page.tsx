'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, Tag, CheckCircle2 } from 'lucide-react';
import { useCartStore } from '../../stores/use-cart-store';
import { formatVND } from '../../lib/utils';
import { Button } from '../../components/ui/button';
import { api } from '../../lib/api-client';
import { useTranslation } from '../../stores/use-language-store';
import { toast } from 'sonner';

export default function CartPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.subtotal);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  const [couponCode, setCouponCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [freeShipping, setFreeShipping] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);
  const [pendingItemId, setPendingItemId] = useState<string | null>(null);

  const handleQuantityChange = async (
    itemId: string,
    currentQuantity: number,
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

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    setIsValidatingCoupon(true);
    try {
      const res = await api.post<any>('/coupons/validate', {
        code: couponCode.trim().toUpperCase(),
        orderSubtotal: subtotal,
      });

      if (res.success && res.data) {
        setDiscountAmount(res.data.discountAmount);
        setFreeShipping(res.data.freeShipping);
        setAppliedCoupon(res.data.code);
        toast.success(res.data.message || `Đã áp dụng mã giảm giá '${res.data.code}'!`);
      } else {
        toast.error(res.message || 'Mã giảm giá không hợp lệ');
      }
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const estimatedShipping = subtotal >= 500000 || freeShipping ? 0 : 30000;
  const estimatedTotal = Math.max(0, subtotal - discountAmount + estimatedShipping);

  if (items.length === 0) {
    return (
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-24 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-bg-soft mx-auto flex items-center justify-center">
          <ShoppingBag className="w-10 h-10 text-foreground-muted" />
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-black uppercase tracking-tight text-foreground">
            {t('cart.bagEmpty')}
          </h1>
          <p className="text-sm text-foreground-muted max-w-md mx-auto">
            {t('cart.bagEmptyDesc')}
          </p>
        </div>
        <Link href="/products">
          <Button size="lg" className="text-xs uppercase tracking-wider font-bold">
            {t('cart.exploreProducts')}
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-black uppercase tracking-tight text-foreground">
          {t('cart.shoppingBag')} ({items.length})
        </h1>
        <p className="text-xs font-semibold uppercase tracking-wider text-foreground-muted mt-1">
          Kiểm tra sản phẩm của bạn và tiếp tục thanh toán
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left: Items List */}
        <div className="lg:col-span-8 divide-y divide-border border-y border-border">
          {items.map((item) => {
            const unitPrice =
              item.variant.priceOverride ??
              item.variant.product.salePrice ??
              item.variant.product.basePrice;
            const image =
              item.variant.product.images[0]?.url ||
              'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80';

            return (
              <div key={item.id} className="py-6 flex gap-4 sm:gap-6">
                <Link
                  href={`/products/${item.variant.product.slug}`}
                  className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-card overflow-hidden bg-bg-secondary flex-shrink-0"
                >
                    <Image
                      src={image}
                      alt={item.variant.product.name}
                      fill
                      sizes="(min-width: 640px) 128px, 96px"
                      className="object-cover object-center"
                  />
                </Link>

                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-foreground-muted">
                          {item.variant.product.brand?.name} • {item.variant.product.sport}
                        </span>
                        <Link
                          href={`/products/${item.variant.product.slug}`}
                          className="block text-base sm:text-lg font-bold text-foreground hover:underline mt-0.5"
                        >
                          {item.variant.product.name}
                        </Link>
                        <p className="text-xs text-foreground-secondary mt-1">
                          Màu: {item.variant.color.name} | Cỡ: {item.variant.size.name}
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="text-base font-black text-foreground">
                          {formatVND(unitPrice * item.quantity)}
                        </span>
                        {item.quantity > 1 && (
                          <span className="text-xs text-foreground-muted block mt-0.5">
                            {formatVND(unitPrice)} / sản phẩm
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    {/* Quantity controls */}
                    <div className="flex items-center border border-border rounded-btn bg-surface">
                      <button
                        onClick={() => handleQuantityChange(item.id, item.quantity, item.quantity - 1, item.variant.product.name)}
                        disabled={pendingItemId === item.id}
                        aria-label={`Giảm số lượng ${item.variant.product.name}`}
                        className="w-8 h-8 flex items-center justify-center hover:bg-bg-soft text-foreground disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-10 text-center text-xs font-bold">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => handleQuantityChange(item.id, item.quantity, item.quantity + 1, item.variant.product.name)}
                        disabled={pendingItemId === item.id}
                        aria-label={`Tăng số lượng ${item.variant.product.name}`}
                        className="w-8 h-8 flex items-center justify-center hover:bg-bg-soft text-foreground disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      onClick={() => handleQuantityChange(item.id, item.quantity, 0, item.variant.product.name)}
                      disabled={pendingItemId === item.id}
                      className="text-xs font-bold text-foreground-muted hover:text-status-error flex items-center gap-1 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" /> {t('cart.remove')}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-4 space-y-6">
          <div className="p-6 rounded-card bg-bg-secondary border border-border space-y-5">
            <h2 className="text-base font-bold uppercase tracking-wider text-foreground">
              {t('cart.orderSummary')}
            </h2>

            {/* Coupon Code Input */}
            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <label className="text-xs font-semibold text-foreground-secondary uppercase tracking-wider flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5" /> {t('cart.promoCode')}
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Ví dụ: WELCOME10"
                  className="flex-1 h-10 px-3 rounded-btn border border-border bg-surface text-xs font-semibold uppercase focus:outline-none focus:border-black"
                />
                <Button
                  type="submit"
                  variant="outline"
                  size="sm"
                  isLoading={isValidatingCoupon}
                  className="text-xs font-bold uppercase"
                >
                  {t('cart.apply')}
                </Button>
              </div>
              {appliedCoupon && (
                <div className="flex items-center gap-1.5 text-xs text-status-success font-semibold mt-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Mã giảm giá &apos;{appliedCoupon}&apos; đang áp dụng
                </div>
              )}
            </form>

            {/* Price Calculations */}
            <div className="space-y-2.5 pt-4 border-t border-border text-sm">
              <div className="flex justify-between text-foreground-secondary">
                <span>{t('cart.subtotal')}</span>
                <span className="font-semibold text-foreground">{formatVND(subtotal)}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-status-success font-semibold">
                  <span>{t('cart.discount')}</span>
                  <span>-{formatVND(discountAmount)}</span>
                </div>
              )}

              <div className="flex justify-between text-foreground-secondary">
                <span>{t('cart.shipping')}</span>
                <span className="font-semibold text-foreground">
                  {estimatedShipping === 0 ? t('common.free') : formatVND(estimatedShipping)}
                </span>
              </div>

              <div className="flex justify-between items-baseline pt-4 border-t border-border">
                <span className="text-base font-bold text-foreground">{t('cart.total')}</span>
                <span className="text-2xl font-black text-foreground">
                  {formatVND(estimatedTotal)}
                </span>
              </div>
            </div>

            <Button
              onClick={() => router.push('/checkout')}
              size="lg"
              className="w-full text-xs uppercase tracking-wider font-bold gap-2 h-12"
            >
              {t('cart.checkout')} <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
