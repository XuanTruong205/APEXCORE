'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { RefreshCw, Home } from 'lucide-react';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('APEXCORE route error', error);
  }, [error]);

  return (
    <section className="mx-auto flex min-h-[65dvh] max-w-[1400px] flex-col justify-center px-4 py-16 sm:px-6 lg:px-12">
      <p className="font-mono text-xs font-bold tracking-[0.18em] text-brand">KHÔNG THỂ TẢI TRANG</p>
      <h1 className="mt-5 max-w-3xl text-4xl font-black uppercase tracking-[-0.04em] text-foreground sm:text-6xl">
        Kết nối vừa bị gián đoạn.
      </h1>
      <p className="mt-5 max-w-xl text-base leading-relaxed text-foreground-secondary">
        Dữ liệu của bạn vẫn được giữ nguyên. Hãy thử tải lại nội dung hoặc quay về trang chủ.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button onClick={reset} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-white transition-transform active:scale-[0.98]">
          <RefreshCw className="h-4 w-4" /> Thử lại
        </button>
        <Link href="/" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-border-strong px-6 text-sm font-bold text-foreground transition-colors hover:bg-bg-soft">
          <Home className="h-4 w-4" /> Về trang chủ
        </Link>
      </div>
    </section>
  );
}
