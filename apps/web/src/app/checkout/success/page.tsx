'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, ArrowRight, Package, Clock, ShieldCheck } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { api } from '../../../lib/api-client';

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get('orderNumber') || 'APX-20260814-001234';
  const orderId = searchParams.get('orderId');

  const [order, setOrder] = useState<any>(null);

  useEffect(() => {
    async function loadOrder() {
      if (orderId) {
        const res = await api.get(`/orders/${orderId}`);
        if (res.success && res.data) {
          setOrder(res.data);
        }
      }
    }
    loadOrder();
  }, [orderId]);

  const timelineSteps = [
    { title: 'Đã đặt đơn', status: 'completed', desc: 'Đã tiếp nhận' },
    { title: 'Đã xác nhận', status: 'current', desc: 'Đã phân bổ kho' },
    { title: 'Đang xử lý', status: 'upcoming', desc: 'Kiểm tra chất lượng' },
    { title: 'Đang vận chuyển', status: 'upcoming', desc: 'APEX Express' },
    { title: 'Đã giao', status: 'upcoming', desc: 'Tại địa chỉ của bạn' },
  ];

  return (
    <div className="max-w-3xl mx-auto px-6 py-16 text-center space-y-10">
      <div className="space-y-3">
        <div className="w-16 h-16 rounded-full bg-green-50 border border-green-200 text-status-success mx-auto flex items-center justify-center">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <span className="text-xs font-mono font-bold tracking-widest text-status-success uppercase">
          ĐƠN HÀNG ĐÃ ĐƯỢC XÁC NHẬN
        </span>
        <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-foreground">
          CẢM ƠN BẠN ĐÃ ĐẶT HÀNG
        </h1>
        <p className="text-xs sm:text-sm text-foreground-muted max-w-md mx-auto">
          Chúng tôi đã gửi email xác nhận gồm thông tin hóa đơn và liên kết theo dõi giao hàng.
        </p>
      </div>

      {/* Order Info Card */}
      <div className="p-6 rounded-card bg-bg-secondary border border-border text-left space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-4 border-b border-border">
          <div>
            <span className="text-xs font-bold text-foreground-muted uppercase tracking-wider">
              Mã đơn hàng
            </span>
            <p className="text-lg font-black text-foreground font-mono">{orderNumber}</p>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-semibold bg-zinc-900 text-white px-3 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" /> Đã xác minh chính hãng
          </div>
        </div>

        {/* Visual Timeline */}
        <div className="space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-foreground">
            Tiến trình xử lý đơn hàng
          </span>
          <div className="grid grid-cols-5 gap-2 pt-2">
            {timelineSteps.map((step, idx) => (
              <div key={idx} className="text-center space-y-1">
                <div
                  className={`h-2 rounded-full mb-2 ${
                    step.status === 'completed'
                      ? 'bg-status-success'
                      : step.status === 'current'
                        ? 'bg-black'
                        : 'bg-zinc-200'
                  }`}
                />
                <p className="text-[11px] font-bold text-foreground truncate">{step.title}</p>
                <p className="text-[10px] text-foreground-muted hidden sm:block">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-4">
        {orderId ? (
          <Link href={`/account/orders/${orderId}`}>
            <Button size="lg" className="text-xs uppercase tracking-wider font-bold gap-2">
              Theo dõi đơn hàng <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        ) : (
          <Link href="/account/orders">
            <Button size="lg" className="text-xs uppercase tracking-wider font-bold gap-2">
              Xem đơn hàng của tôi <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        )}
        <Link href="/products">
          <Button variant="outline" size="lg" className="text-xs uppercase tracking-wider font-bold">
            Tiếp tục mua sắm
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center">Đang tải xác nhận đơn hàng...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
