'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { useTranslation } from '../../stores/use-language-store';
import { toast } from 'sonner';
import { api } from '../../lib/api-client';

export function Footer() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newsletterError, setNewsletterError] = useState<string | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      toast.error('Vui lòng nhập địa chỉ email hợp lệ');
      return;
    }

    setIsSubmitting(true);
    setNewsletterError(null);
    const response = await api.post<{ email: string }>('/newsletter/subscribe', {
      email: email.trim().toLowerCase(),
      consent: true,
    });
    setIsSubmitting(false);

    if (!response.success) {
      const message = 'Đăng ký nhận bản tin đang tạm thời không khả dụng. Vui lòng thử lại sau.';
      setNewsletterError(message);
      toast.error(message);
      return;
    }

    setIsSubscribed(true);
    toast.success('Đã lưu đăng ký. Bạn có thể hủy đăng ký bất cứ lúc nào.');
    setEmail('');
  };

  const footerLinks = {
    shop: [
      { label: 'Hàng mới về', href: '/products?isNew=true' },
      { label: 'Giày & phụ kiện nam', href: '/products?gender=MEN' },
      { label: 'Bộ sưu tập nữ', href: '/products?gender=WOMEN' },
      { label: 'Giày chạy marathon', href: '/products?sport=RUNNING' },
      { label: 'Giày đinh bóng đá', href: '/products?sport=FOOTBALL' },
      { label: 'Khuyến mãi', href: '/products?sort=popular' },
    ],
    sports: [
      { label: 'Chạy đường bằng & địa hình', href: '/products?sport=RUNNING' },
      { label: 'Bóng đá & futsal', href: '/products?sport=FOOTBALL' },
      { label: 'Bóng rổ hiệu năng cao', href: '/products?sport=BASKETBALL' },
      { label: 'CrossFit & tập gym', href: '/products?sport=TRAINING' },
      { label: 'Phong cách thường ngày & đường phố', href: '/products?sport=LIFESTYLE' },
      { label: 'Phụ kiện thể thao', href: '/products?category=accessories' },
    ],
    help: [
      { label: 'Trạng thái & theo dõi đơn hàng', href: '/account/orders' },
      { label: 'Vận chuyển & giao hàng', href: '/shipping' },
      { label: 'Đổi trả', href: '/returns' },
      { label: 'Hướng dẫn chọn cỡ', href: '/size-guide' },
      { label: 'Phương thức thanh toán (COD/thẻ)', href: '/payments' },
      { label: 'Liên hệ hỗ trợ', href: '/contact' },
    ],
    company: [
      { label: 'Về APEXCORE', href: '/about' },
      { label: 'Bền vững & công nghệ', href: '/sustainability' },
      { label: 'Cơ hội nghề nghiệp', href: '/careers' },
      { label: 'Điều khoản dịch vụ', href: '/terms' },
      { label: 'Chính sách riêng tư', href: '/privacy' },
    ],
  };

  return (
    <footer className="mt-20 border-t border-border bg-bg-secondary">
      {/* Newsletter Bar */}
      <div className="border-b border-border bg-brand-soft/40">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-2">
              <span className="text-xs font-mono font-bold tracking-widest text-foreground-muted uppercase">
                {t('home.joinMovement')}
              </span>
              <h3 className="text-2xl md:text-3xl font-black tracking-tight text-foreground uppercase">
                {t('home.beFirstToDrop')}
              </h3>
              <p className="text-sm text-foreground-secondary max-w-md">
                {t('home.newsletterDesc')}
              </p>
            </div>

            <div className="lg:col-span-6">
              {isSubscribed ? (
                <div className="flex items-center gap-3 p-4 rounded-card bg-zinc-50 border border-green-200 text-status-success text-sm font-semibold">
                  <CheckCircle2 className="w-5 h-5 text-status-success flex-shrink-0" />
                  <span>Đã lưu đăng ký. Bạn có thể hủy đăng ký bất cứ lúc nào.</span>
                </div>
              ) : (
                <div className="max-w-md">
                  <form onSubmit={handleSubscribe} className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Nhập địa chỉ email..."
                      aria-label="Địa chỉ email nhận bản tin"
                      aria-describedby={newsletterError ? 'newsletter-error' : undefined}
                      disabled={isSubmitting}
                      className="h-12 min-w-0 flex-1 rounded-btn border border-border bg-surface px-4 text-sm text-foreground placeholder:text-foreground-muted focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand disabled:opacity-60"
                    />
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="fera-shimmer-button flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-btn bg-brand px-6 text-sm font-bold uppercase tracking-wider text-white active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                      {isSubmitting ? 'Đang gửi' : t('home.subscribe')}
                    </button>
                  </form>
                  {newsletterError && (
                    <p id="newsletter-error" className="mt-2 text-xs font-medium text-status-error" role="alert">
                      {newsletterError}
                    </p>
                  )}
                  <p className="mt-2 text-[11px] leading-relaxed text-foreground-muted">
                    Khi đăng ký, bạn đồng ý nhận các cập nhật tiếp thị. Bạn có thể hủy đăng ký bất cứ lúc nào.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Directory Links */}
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1 space-y-4">
            <Link href="/" className="inline-block">
              <span className="font-black text-2xl tracking-tighter uppercase text-foreground">
                APEX<span className="text-brand font-normal">CORE</span>
              </span>
            </Link>
            <p className="text-sm text-foreground-secondary leading-relaxed">
              Giày, trang phục và dụng cụ thể thao hiệu năng cao được chế tác chính xác cho nhà vô địch lẫn người tập luyện mỗi ngày.
            </p>
          </div>

          {/* Shop */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">Mua sắm</h4>
            <ul className="space-y-2.5">
              {footerLinks.shop.map((link, idx) => (
                <li key={idx}>
                  <Link
                    href={link.href}
                    className="text-sm font-medium text-foreground-secondary transition-colors hover:text-brand"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Sports */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">Thể thao</h4>
            <ul className="space-y-2.5">
              {footerLinks.sports.map((link, idx) => (
                <li key={idx}>
                  <Link
                    href={link.href}
                    className="text-sm font-medium text-foreground-secondary transition-colors hover:text-brand"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">Trợ giúp & hỗ trợ</h4>
            <ul className="space-y-2.5">
              {footerLinks.help.map((link, idx) => (
                <li key={idx}>
                  <Link
                    href={link.href}
                    className="text-sm font-medium text-foreground-secondary transition-colors hover:text-brand"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">Công ty</h4>
            <ul className="space-y-2.5">
              {footerLinks.company.map((link, idx) => (
                <li key={idx}>
                  <Link
                    href={link.href}
                    className="text-sm font-medium text-foreground-secondary transition-colors hover:text-brand"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-foreground-muted">
          <div>
            © {new Date().getFullYear()} APEXCORE. Bảo lưu mọi quyền. Đồ thể thao được thiết kế chuẩn xác.
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-center">
            <Link href="/privacy" className="hover:text-foreground transition-colors">
              Thông báo riêng tư
            </Link>
            <Link href="/terms" className="hover:text-foreground transition-colors">
              Điều khoản bán hàng
            </Link>
            <Link href="/cookies" className="hover:text-foreground transition-colors">
              Tùy chọn cookie
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
