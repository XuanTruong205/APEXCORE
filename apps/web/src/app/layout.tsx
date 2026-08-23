import type { Metadata } from 'next';
import { Suspense } from 'react';
import './globals.css';
import { QueryProvider } from '../components/providers/query-provider';
import { AuthProvider } from '../components/providers/auth-provider';
import { ToastProvider } from '../components/providers/toast-provider';
import { Header } from '../components/layout/header';
import { Footer } from '../components/layout/footer';
import { CartDrawer } from '../components/cart/cart-drawer';
import { RouteProgress } from '../components/navigation/route-progress';

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'APEXCORE | Giày và trang phục thể thao hiệu năng cao',
  description:
    'Trải nghiệm hiệu năng vượt trội với giày chạy marathon, giày đinh bóng đá sân cỏ tự nhiên, trang phục gym và phụ kiện thể thao thiết yếu.',
  keywords: [
    'thương mại điện tử thể thao',
    'giày chạy bộ',
    'giày marathon',
    'giày bóng đá',
    'giày bóng rổ',
    'trang phục gym',
    'apexcore',
  ],
  authors: [{ name: 'APEXCORE' }],
  alternates: { canonical: '/' },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
  openGraph: {
    title: 'APEXCORE | Giày và trang phục thể thao hiệu năng cao',
    description:
      'Trang bị hiệu năng cao cho mọi chuyển động. Khám phá sản phẩm mới nhất cho chạy bộ, bóng đá, bóng rổ và tập luyện.',
    url: siteUrl,
    siteName: 'APEXCORE',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'APEXCORE | Giày và trang phục thể thao hiệu năng cao',
    description: 'Trang bị hiệu năng cao cho mọi chuyển động.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="min-h-screen flex flex-col antialiased selection:bg-brand selection:text-white">
        <QueryProvider>
          <AuthProvider>
            <Suspense fallback={null}>
              <RouteProgress />
            </Suspense>
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <CartDrawer />
            <ToastProvider />
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
