'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  ShieldCheck,
  Truck,
  CreditCard,
  Banknote,
  Lock,
  ArrowRight,
  CheckCircle2,
  Tag,
  MapPin,
  Plus,
} from 'lucide-react';
import { useCartStore } from '../../stores/use-cart-store';
import { useAuthStore } from '../../stores/use-auth-store';
import { api } from '../../lib/api-client';
import { formatVND } from '../../lib/utils';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { ShippingMethod, PaymentMethod, Address } from '@apexcore/types';
import { toast } from 'sonner';

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.subtotal);
  const clearCart = useCartStore((s) => s.clearCart);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);

  // Address State
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('NEW');
  const [newAddress, setNewAddress] = useState({
    fullName: '',
    phone: '',
    province: 'Thành phố Hồ Chí Minh',
    district: 'Quận 1',
    ward: 'Phường Bến Nghé',
    addressLine: '',
    postalCode: '700000',
  });

  // Shipping & Payment Options
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>(ShippingMethod.STANDARD);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.COD);
  const [orderNote, setOrderNote] = useState('');

  // Coupon State
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [freeShipping, setFreeShipping] = useState(false);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);

  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const idempotencyKeyRef = useRef<string | null>(null);
  const onlinePaymentsEnabled = process.env.NEXT_PUBLIC_ONLINE_PAYMENTS_ENABLED === 'true';

  useEffect(() => {
    async function loadUserData() {
      if (isAuthenticated) {
        const res = await api.get<Address[]>('/addresses');
        if (res.success && res.data && res.data.length > 0) {
          setSavedAddresses(res.data);
          const defaultAddr = res.data.find((a) => a.isDefault) || res.data[0];
          setSelectedAddressId(defaultAddr.id);
        }
      }
    }
    loadUserData();
  }, [isAuthenticated]);

  useEffect(() => {
    if (user && selectedAddressId === 'NEW') {
      setNewAddress((prev) => ({
        ...prev,
        fullName: user.fullName || '',
        phone: user.phone || '',
      }));
    }
  }, [user, selectedAddressId]);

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

  const calculatedShippingFee =
    freeShipping || (shippingMethod === ShippingMethod.STANDARD && subtotal >= 500000)
      ? 0
      : shippingMethod === ShippingMethod.EXPRESS
        ? 60000
        : 30000;

  const grandTotal = Math.max(0, subtotal - discountAmount + calculatedShippingFee);

  const handlePlaceOrder = async () => {
    if (isPlacingOrder) return;
    if (!isAuthenticated) {
      toast.error('Vui lòng đăng nhập hoặc tạo tài khoản để hoàn tất thanh toán');
      router.push('/login?redirect=/checkout');
      return;
    }

    let shippingAddress: any;
    if (selectedAddressId !== 'NEW') {
      const found = savedAddresses.find((a) => a.id === selectedAddressId);
      if (!found) {
        toast.error('Vui lòng chọn địa chỉ giao hàng hợp lệ');
        return;
      }
      shippingAddress = {
        fullName: found.fullName,
        phone: found.phone,
        province: found.province,
        district: found.district,
        ward: found.ward,
        addressLine: found.addressLine,
        postalCode: found.postalCode || '700000',
      };
    } else {
      if (!newAddress.fullName || !newAddress.phone || !newAddress.addressLine) {
        toast.error('Vui lòng điền đầy đủ họ tên người nhận, số điện thoại và địa chỉ giao hàng');
        return;
      }
      shippingAddress = newAddress;
    }

    setIsPlacingOrder(true);
    try {
      if (paymentMethod !== PaymentMethod.COD && !onlinePaymentsEnabled) {
        toast.error('Thanh toán trực tuyến hiện chưa được kích hoạt. Vui lòng chọn COD.');
        return;
      }

      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current = globalThis.crypto?.randomUUID?.()
          ?? `checkout-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      }
      const res = await api.post<any>('/orders', {
        shippingAddress,
        shippingMethod,
        paymentMethod,
        couponCode: appliedCoupon,
        note: orderNote.trim() || undefined,
      }, {
        headers: { 'Idempotency-Key': idempotencyKeyRef.current },
      });

      if (res.success && res.data) {
        const order = res.data;
        if (paymentMethod !== PaymentMethod.COD) {
          const payment = await api.post<any>('/payments/create-intent', {
            orderId: order.id,
            method: paymentMethod,
          });
          if (!payment.success || !payment.data?.redirectUrl) {
            toast.error(payment.message || 'Không thể mở cổng thanh toán. Vui lòng thử lại.');
            return;
          }
          await clearCart();
          window.location.assign(payment.data.redirectUrl);
          return;
        }

        await clearCart();
        idempotencyKeyRef.current = null;
        toast.success(`Đặt đơn #${order.orderNumber} thành công!`);
        router.push(`/checkout/success?orderNumber=${order.orderNumber}&orderId=${order.id}`);
      } else {
        toast.error(res.message || 'Không thể đặt hàng. Vui lòng kiểm tra tồn kho hoặc thông tin đơn.');
      }
    } catch (err: any) {
      toast.error(err.message || 'Lỗi máy chủ khi thanh toán');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-24 text-center space-y-6">
        <h1 className="text-2xl font-black uppercase text-foreground">Giỏ hàng của bạn đang trống</h1>
        <p className="text-xs text-foreground-muted">Vui lòng thêm sản phẩm vào giỏ trước khi thanh toán.</p>
        <Link href="/products">
          <Button size="md">Khám phá sản phẩm</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12 py-10 space-y-10">
      <div className="flex items-center justify-between pb-6 border-b border-border">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-foreground">
            THANH TOÁN AN TOÀN
          </h1>
          <p className="text-xs font-semibold uppercase tracking-wider text-foreground-muted mt-1">
            Thanh toán được mã hóa 256-bit
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-status-success">
          <Lock className="w-4 h-4" /> Mã hóa SSL
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left: Checkout Steps */}
        <div className="lg:col-span-7 space-y-10">
          {/* STEP 1: Shipping Address */}
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-black text-white text-xs font-bold flex items-center justify-center">
                1
              </span>
              <h2 className="text-base font-bold uppercase tracking-wider text-foreground">
                Địa chỉ giao hàng
              </h2>
            </div>

            {savedAddresses.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {savedAddresses.map((addr) => (
                  <div
                    key={addr.id}
                    onClick={() => setSelectedAddressId(addr.id)}
                    className={`p-4 rounded-card border cursor-pointer transition-all ${
                      selectedAddressId === addr.id
                        ? 'border-black bg-zinc-50 shadow-subtle'
                        : 'border-border bg-surface hover:border-zinc-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-foreground">{addr.fullName}</span>
                      {addr.isDefault && (
                        <span className="text-[10px] font-bold bg-black text-white px-2 py-0.5 rounded-full">
                          Mặc định
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-foreground-secondary">{addr.phone}</p>
                    <p className="text-xs text-foreground-muted mt-1 leading-relaxed">
                      {addr.addressLine}, {addr.ward}, {addr.district}, {addr.province}
                    </p>
                  </div>
                ))}

                <div
                  onClick={() => setSelectedAddressId('NEW')}
                  className={`p-4 rounded-card border border-dashed flex items-center justify-center gap-2 cursor-pointer transition-all ${
                    selectedAddressId === 'NEW'
                      ? 'border-black bg-zinc-50 font-bold'
                      : 'border-border hover:border-black text-foreground-muted'
                  }`}
                >
                  <Plus className="w-4 h-4" />
                  <span className="text-xs uppercase font-bold">Dùng địa chỉ mới</span>
                </div>
              </div>
            )}

            {selectedAddressId === 'NEW' && (
              <div className="p-6 rounded-card border border-border bg-bg-secondary space-y-4 pt-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Họ và tên người nhận"
                    required
                    value={newAddress.fullName}
                    onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                    placeholder="Ví dụ: Nguyễn Văn An"
                  />
                  <Input
                    label="Số điện thoại"
                    required
                    value={newAddress.phone}
                    onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                    placeholder="Ví dụ: 0987654321"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Input
                    label="Tỉnh / Thành phố"
                    required
                    value={newAddress.province}
                    onChange={(e) => setNewAddress({ ...newAddress, province: e.target.value })}
                  />
                  <Input
                    label="Quận / Huyện"
                    required
                    value={newAddress.district}
                    onChange={(e) => setNewAddress({ ...newAddress, district: e.target.value })}
                  />
                  <Input
                    label="Phường / Xã"
                    required
                    value={newAddress.ward}
                    onChange={(e) => setNewAddress({ ...newAddress, ward: e.target.value })}
                  />
                </div>

                <Input
                  label="Địa chỉ chi tiết"
                  required
                  value={newAddress.addressLine}
                  onChange={(e) => setNewAddress({ ...newAddress, addressLine: e.target.value })}
                  placeholder="Ví dụ: 123 đường Lê Lợi, phường Bến Nghé"
                />
              </div>
            )}
          </section>

          {/* STEP 2: Shipping Method */}
          <section className="space-y-4 pt-4 border-t border-border">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-black text-white text-xs font-bold flex items-center justify-center">
                2
              </span>
              <h2 className="text-base font-bold uppercase tracking-wider text-foreground">
                Phương thức giao hàng
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div
                onClick={() => setShippingMethod(ShippingMethod.STANDARD)}
                className={`p-4 rounded-card border cursor-pointer transition-all flex justify-between items-center ${
                  shippingMethod === ShippingMethod.STANDARD
                    ? 'border-black bg-zinc-50 shadow-subtle'
                    : 'border-border bg-surface hover:border-zinc-300'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-black" />
                    <span className="text-xs font-bold uppercase tracking-wider text-foreground">
                      Giao hàng tiêu chuẩn
                    </span>
                  </div>
                  <span className="text-xs text-foreground-muted mt-1 block">
                    Dự kiến 2-4 ngày làm việc
                  </span>
                </div>
                <span className="text-xs font-bold text-foreground">
                  {freeShipping || subtotal >= 500000 ? 'MIỄN PHÍ' : '30.000đ'}
                </span>
              </div>

              <div
                onClick={() => setShippingMethod(ShippingMethod.EXPRESS)}
                className={`p-4 rounded-card border cursor-pointer transition-all flex justify-between items-center ${
                  shippingMethod === ShippingMethod.EXPRESS
                    ? 'border-black bg-zinc-50 shadow-subtle'
                    : 'border-border bg-surface hover:border-zinc-300'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-black" />
                    <span className="text-xs font-bold uppercase tracking-wider text-foreground">
                      APEX giao hỏa tốc
                    </span>
                  </div>
                  <span className="text-xs text-foreground-muted mt-1 block">
                    Dự kiến 1-2 ngày làm việc
                  </span>
                </div>
                <span className="text-xs font-bold text-foreground">60,000đ</span>
              </div>
            </div>
          </section>

          {/* STEP 3: Payment Method */}
          <section className="space-y-4 pt-4 border-t border-border">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-black text-white text-xs font-bold flex items-center justify-center">
                3
              </span>
              <h2 className="text-base font-bold uppercase tracking-wider text-foreground">
                Phương thức thanh toán
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div
                onClick={() => setPaymentMethod(PaymentMethod.COD)}
                className={`p-4 rounded-card border cursor-pointer transition-all space-y-2 ${
                  paymentMethod === PaymentMethod.COD
                    ? 'border-black bg-zinc-50 shadow-subtle'
                    : 'border-border bg-surface hover:border-zinc-300'
                }`}
              >
                <Banknote className="w-5 h-5 text-black" />
                <div className="text-xs font-bold uppercase text-foreground">Thanh toán khi nhận hàng (COD)</div>
                <p className="text-[11px] text-foreground-muted">Thanh toán an toàn khi nhận kiện hàng.</p>
              </div>

              <div
                onClick={() => onlinePaymentsEnabled && setPaymentMethod(PaymentMethod.CREDIT_CARD)}
                aria-disabled={!onlinePaymentsEnabled}
                className={`p-4 rounded-card border cursor-pointer transition-all space-y-2 ${
                  paymentMethod === PaymentMethod.CREDIT_CARD
                    ? 'border-black bg-zinc-50 shadow-subtle'
                    : 'border-border bg-surface hover:border-zinc-300'
                } ${!onlinePaymentsEnabled ? 'cursor-not-allowed opacity-50' : ''}`}
              >
                <CreditCard className="w-5 h-5 text-black" />
                <div className="text-xs font-bold uppercase text-foreground">Visa / MasterCard</div>
                <p className="text-[11px] text-foreground-muted">
                  {onlinePaymentsEnabled ? 'Xác thực tức thời qua cổng thanh toán mã hóa 256-bit.' : 'Sắp hỗ trợ.'}
                </p>
              </div>

              <div
                onClick={() => onlinePaymentsEnabled && setPaymentMethod(PaymentMethod.VNPAY)}
                aria-disabled={!onlinePaymentsEnabled}
                className={`p-4 rounded-card border cursor-pointer transition-all space-y-2 ${
                  paymentMethod === PaymentMethod.VNPAY
                    ? 'border-black bg-zinc-50 shadow-subtle'
                    : 'border-border bg-surface hover:border-zinc-300'
                } ${!onlinePaymentsEnabled ? 'cursor-not-allowed opacity-50' : ''}`}
              >
                <ShieldCheck className="w-5 h-5 text-black" />
                <div className="text-xs font-bold uppercase text-foreground">VNPay / MoMo QR</div>
                <p className="text-[11px] text-foreground-muted">
                  {onlinePaymentsEnabled ? 'Quét mã QR bằng ứng dụng ngân hàng hoặc MoMo.' : 'Sắp hỗ trợ.'}
                </p>
              </div>
            </div>
          </section>

          {/* Delivery Instructions Note */}
          <div className="space-y-2 pt-2">
            <label className="text-xs font-bold uppercase tracking-wider text-foreground-secondary">
              Ghi chú giao hàng (không bắt buộc)
            </label>
            <input
              type="text"
              value={orderNote}
              onChange={(e) => setOrderNote(e.target.value)}
              placeholder="Ví dụ: Giao tại quầy lễ tân"
              className="w-full h-11 px-4 text-xs font-medium rounded-input border border-border bg-surface focus:outline-none focus:border-black"
            />
          </div>
        </div>

        {/* Right: Order Summary Sidebar */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-card bg-bg-secondary border border-border space-y-6">
            <h3 className="text-base font-bold uppercase tracking-wider text-foreground">
              Kiểm tra sản phẩm ({items.length})
            </h3>

            {/* Compact Item List */}
            <div className="max-h-60 overflow-y-auto divide-y divide-border pr-2">
              {items.map((item) => {
                const unitPrice =
                  item.variant.priceOverride ??
                  item.variant.product.salePrice ??
                  item.variant.product.basePrice;
                const image =
                  item.variant.product.images[0]?.url ||
                  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200&q=80';

                return (
                  <div key={item.id} className="py-3 flex items-center gap-3">
                    <div className="relative w-14 h-14 rounded-input overflow-hidden bg-white flex-shrink-0 border border-border">
                        <Image
                          src={image}
                          alt={item.variant.product.name}
                          fill
                          sizes="56px"
                          className="object-cover object-center"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-foreground truncate">
                        {item.variant.product.name}
                      </h4>
                      <p className="text-[11px] text-foreground-muted">
                        {item.variant.color.name} • {item.variant.size.name} • Số lượng: {item.quantity}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-foreground">
                      {formatVND(unitPrice * item.quantity)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Coupon Code Input */}
            <form onSubmit={handleApplyCoupon} className="space-y-2 pt-2 border-t border-border">
              <label className="text-xs font-semibold text-foreground-secondary uppercase tracking-wider flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5" /> Mã giảm giá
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
                  Áp dụng
                </Button>
              </div>
              {appliedCoupon && (
                <div className="flex items-center gap-1.5 text-xs text-status-success font-semibold mt-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Đã áp dụng mã &apos;{appliedCoupon}&apos;
                </div>
              )}
            </form>

            {/* Price Calculations */}
            <div className="space-y-2.5 pt-4 border-t border-border text-sm">
              <div className="flex justify-between text-foreground-secondary">
                <span>Tạm tính</span>
                <span className="font-semibold text-foreground">{formatVND(subtotal)}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-status-success font-semibold">
                  <span>Giảm giá khuyến mãi</span>
                  <span>-{formatVND(discountAmount)}</span>
                </div>
              )}

              <div className="flex justify-between text-foreground-secondary">
                <span>Vận chuyển ({shippingMethod === ShippingMethod.EXPRESS ? 'hỏa tốc' : 'tiêu chuẩn'})</span>
                <span className="font-semibold text-foreground">
                  {calculatedShippingFee === 0 ? 'MIỄN PHÍ' : formatVND(calculatedShippingFee)}
                </span>
              </div>

              <div className="flex justify-between items-baseline pt-4 border-t border-border">
                <span className="text-base font-bold text-foreground">Tổng thanh toán</span>
                <span className="text-2xl font-black text-foreground">
                  {formatVND(grandTotal)}
                </span>
              </div>
            </div>

            <Button
              onClick={handlePlaceOrder}
              isLoading={isPlacingOrder}
              size="lg"
              className="w-full text-xs uppercase tracking-wider font-bold gap-2 h-14"
            >
              {isPlacingOrder ? 'Đang xử lý đơn hàng...' : 'Đặt hàng & hoàn tất'} <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
