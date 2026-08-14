import type { Metadata } from 'next';
import './globals.css';
import { QueryProvider } from '../components/providers/query-provider';
import { AuthProvider } from '../components/providers/auth-provider';
import { ToastProvider } from '../components/providers/toast-provider';
import { Header } from '../components/layout/header';
import { Footer } from '../components/layout/footer';
import { CartDrawer } from '../components/cart/cart-drawer';

export const metadata: Metadata = {
  title: 'APEXCORE | High-Performance Athletic Footwear & Apparel',
  description:
    'Experience the next level of performance. Engineered marathon shoes, firm ground football cleats, gym apparel, and athletic essentials.',
  keywords: [
    'sports e-commerce',
    'running shoes',
    'marathon shoes',
    'football boots',
    'basketball sneakers',
    'gym wear',
    'apexcore',
  ],
  authors: [{ name: 'APEXCORE' }],
  openGraph: {
    title: 'APEXCORE | High-Performance Athletic Footwear & Apparel',
    description:
      'Performance gear engineered for every move. Discover the latest drops in running, football, basketball, and training.',
    url: 'https://apexcore.com',
    siteName: 'APEXCORE',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col antialiased selection:bg-black selection:text-white">
        <QueryProvider>
          <AuthProvider>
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
