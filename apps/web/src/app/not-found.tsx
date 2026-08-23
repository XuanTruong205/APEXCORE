import Link from 'next/link';
import { ArrowLeft, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[65dvh] max-w-[1400px] flex-col justify-center px-4 py-16 sm:px-6 lg:px-12">
      <p className="font-mono text-xs font-bold tracking-[0.18em] text-brand">404</p>
      <h1 className="mt-5 max-w-3xl text-4xl font-black uppercase tracking-[-0.04em] text-foreground sm:text-6xl">
        Không tìm thấy trang này.
      </h1>
      <p className="mt-5 max-w-xl text-base leading-relaxed text-foreground-secondary">
        Đường dẫn có thể đã thay đổi hoặc sản phẩm không còn được phân phối.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/products" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-white transition-transform active:scale-[0.98]">
          <Search className="h-4 w-4" /> Xem sản phẩm
        </Link>
        <Link href="/" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-border-strong px-6 text-sm font-bold text-foreground transition-colors hover:bg-bg-soft">
          <ArrowLeft className="h-4 w-4" /> Về trang chủ
        </Link>
      </div>
    </section>
  );
}
