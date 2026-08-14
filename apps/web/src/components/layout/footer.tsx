'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useTranslation } from '../../stores/use-language-store';
import { LanguageSwitcher } from '../ui/language-switcher';
import { toast } from 'sonner';

export function Footer() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }
    setIsSubscribed(true);
    toast.success(t('home.subscribeSuccess'));
    setEmail('');
  };

  const footerLinks = {
    shop: [
      { label: 'New Arrivals', href: '/products?isNew=true' },
      { label: 'Men’s Footwear & Gear', href: '/products?gender=MEN' },
      { label: 'Women’s Collection', href: '/products?gender=WOMEN' },
      { label: 'Marathon Racers', href: '/products?sport=RUNNING' },
      { label: 'Football Cleats', href: '/products?sport=FOOTBALL' },
      { label: 'Sale & Promotions', href: '/products?sort=popular' },
    ],
    sports: [
      { label: 'Road & Trail Running', href: '/products?sport=RUNNING' },
      { label: 'Football & Futsal', href: '/products?sport=FOOTBALL' },
      { label: 'Basketball Performance', href: '/products?sport=BASKETBALL' },
      { label: 'CrossFit & Gym Training', href: '/products?sport=TRAINING' },
      { label: 'Streetwear & Lifestyle', href: '/products?sport=LIFESTYLE' },
      { label: 'Athletic Equipment', href: '/products?category=accessories' },
    ],
    help: [
      { label: 'Order Status & Tracking', href: '/account/orders' },
      { label: 'Shipping & Delivery', href: '/shipping' },
      { label: 'Returns & Exchanges', href: '/returns' },
      { label: 'Size & Fit Guides', href: '/size-guide' },
      { label: 'Payment Options (COD/Card)', href: '/payments' },
      { label: 'Contact Support', href: '/contact' },
    ],
    company: [
      { label: 'About APEXCORE', href: '/about' },
      { label: 'Sustainability & Tech', href: '/sustainability' },
      { label: 'Careers at APEXCORE', href: '/careers' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Privacy Policy', href: '/privacy' },
    ],
  };

  return (
    <footer className="bg-bg-secondary border-t border-border mt-20">
      {/* Newsletter Bar */}
      <div className="border-b border-border bg-surface">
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
                  <span>{t('home.subscribeSuccess')}</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex gap-2 max-w-md">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address..."
                    className="flex-1 h-12 px-4 rounded-btn border border-border bg-surface text-sm text-foreground placeholder:text-foreground-muted focus:border-black focus:outline-none focus:ring-1 focus:ring-black"
                  />
                  <button
                    type="submit"
                    className="h-12 px-6 rounded-btn bg-black text-white font-bold text-xs uppercase tracking-wider hover:bg-zinc-800 transition-colors flex items-center gap-2"
                  >
                    {t('home.subscribe')} <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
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
                APEX<span className="text-foreground-muted font-normal">CORE</span>
              </span>
            </Link>
            <p className="text-xs text-foreground-secondary leading-relaxed">
              Engineered athletic footwear, apparel, and performance equipment crafted with precision for champions and daily athletes.
            </p>
            <div className="pt-2 flex items-center gap-3">
              <LanguageSwitcher variant="dropdown" />
            </div>
          </div>

          {/* Shop */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">Shop</h4>
            <ul className="space-y-2.5">
              {footerLinks.shop.map((link, idx) => (
                <li key={idx}>
                  <Link
                    href={link.href}
                    className="text-xs font-medium text-foreground-secondary hover:text-black transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Sports */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">Sports</h4>
            <ul className="space-y-2.5">
              {footerLinks.sports.map((link, idx) => (
                <li key={idx}>
                  <Link
                    href={link.href}
                    className="text-xs font-medium text-foreground-secondary hover:text-black transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">Help & Support</h4>
            <ul className="space-y-2.5">
              {footerLinks.help.map((link, idx) => (
                <li key={idx}>
                  <Link
                    href={link.href}
                    className="text-xs font-medium text-foreground-secondary hover:text-black transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">Company</h4>
            <ul className="space-y-2.5">
              {footerLinks.company.map((link, idx) => (
                <li key={idx}>
                  <Link
                    href={link.href}
                    className="text-xs font-medium text-foreground-secondary hover:text-black transition-colors"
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
            © {new Date().getFullYear()} APEXCORE Commerce Inc. All rights reserved. Precision Sports Engineered.
          </div>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-black transition-colors">
              Privacy Notice
            </Link>
            <Link href="/terms" className="hover:text-black transition-colors">
              Terms of Sale
            </Link>
            <Link href="/cookies" className="hover:text-black transition-colors">
              Cookie Preferences
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
