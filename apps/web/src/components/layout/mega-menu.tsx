'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

interface MegaMenuProps {
  activeTab: string | null;
  onClose: () => void;
}

export function MegaMenu({ activeTab, onClose }: MegaMenuProps) {
  if (!activeTab) return null;

  const menuConfig: Record<
    string,
    {
      columns: { title: string; links: { label: string; href: string }[] }[];
      featuredBanner: {
        title: string;
        tag: string;
        image: string;
        href: string;
      };
    }
  > = {
    MEN: {
      columns: [
        {
          title: 'Footwear',
          links: [
            { label: 'All Men’s Shoes', href: '/products?gender=MEN' },
            { label: 'Running & Marathon', href: '/products?gender=MEN&sport=RUNNING' },
            { label: 'Football Cleats', href: '/products?gender=MEN&sport=FOOTBALL' },
            { label: 'Basketball Shoes', href: '/products?gender=MEN&sport=BASKETBALL' },
            { label: 'CrossFit & Gym Trainers', href: '/products?gender=MEN&sport=TRAINING' },
            { label: 'Streetwear Sneakers', href: '/products?gender=MEN&sport=LIFESTYLE' },
          ],
        },
        {
          title: 'Apparel',
          links: [
            { label: 'Performance T-Shirts & Tops', href: '/products?gender=MEN' },
            { label: 'Split Shorts & Training Tights', href: '/products?gender=MEN' },
            { label: 'Heavyweight Hoodies', href: '/products?gender=MEN' },
            { label: 'Compression Baselayers', href: '/products?gender=MEN' },
            { label: 'Windbreakers & Tracksuits', href: '/products?gender=MEN' },
          ],
        },
        {
          title: 'Shop by Brand',
          links: [
            { label: 'Nike Performance', href: '/products?brand=nike' },
            { label: 'Adidas Innovation', href: '/products?brand=adidas' },
            { label: 'Under Armour HeatGear', href: '/products?brand=under-armour' },
            { label: 'Puma Velocity', href: '/products?brand=puma' },
            { label: 'New Balance USA', href: '/products?brand=new-balance' },
            { label: 'ASICS Sound Mind', href: '/products?brand=asics' },
          ],
        },
      ],
      featuredBanner: {
        title: 'Apex Carbon Velocity Pro',
        tag: 'NEW RELEASE DROP',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80',
        href: '/products/apex-carbon-velocity-pro',
      },
    },
    WOMEN: {
      columns: [
        {
          title: 'Footwear',
          links: [
            { label: 'All Women’s Shoes', href: '/products?gender=WOMEN' },
            { label: 'Running & Marathon', href: '/products?gender=WOMEN&sport=RUNNING' },
            { label: 'Gym & Studio Trainers', href: '/products?gender=WOMEN&sport=TRAINING' },
            { label: 'Lifestyle Sneakers', href: '/products?gender=WOMEN&sport=LIFESTYLE' },
            { label: 'Trail & Hiking Shoes', href: '/products?gender=WOMEN' },
          ],
        },
        {
          title: 'Apparel',
          links: [
            { label: 'Sculpt High-Waist Leggings', href: '/products?gender=WOMEN' },
            { label: 'Seamless Sports Bras', href: '/products?gender=WOMEN' },
            { label: 'Oversized Cropped Hoodies', href: '/products?gender=WOMEN' },
            { label: 'Breathable Running Tanks', href: '/products?gender=WOMEN' },
            { label: 'Training Shorts & Biker Sets', href: '/products?gender=WOMEN' },
          ],
        },
        {
          title: 'Featured Collections',
          links: [
            { label: 'Apex Sculpt & Contour Collection', href: '/products?gender=WOMEN' },
            { label: 'Marathon Ready Packs', href: '/products?gender=WOMEN&sport=RUNNING' },
            { label: 'Neutral Monochrome Essentials', href: '/products?gender=WOMEN' },
          ],
        },
      ],
      featuredBanner: {
        title: 'CoreSeamless Studio Series',
        tag: 'PREMIUM FITNESS',
        image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600&q=80',
        href: '/products/apex-sculpthigh-compression-leggings',
      },
    },
    SHOES: {
      columns: [
        {
          title: 'By Sport',
          links: [
            { label: 'Marathon & Road Running', href: '/products?sport=RUNNING' },
            { label: 'Firm Ground Football Cleats', href: '/products?sport=FOOTBALL' },
            { label: 'Court Pro Basketball', href: '/products?sport=BASKETBALL' },
            { label: 'CrossFit & Gym Stability', href: '/products?sport=TRAINING' },
            { label: 'Classic Streetwear Sneakers', href: '/products?sport=LIFESTYLE' },
          ],
        },
        {
          title: 'Trending Silhouettes',
          links: [
            { label: 'Carbon Fiber Marathon Racers', href: '/products?sport=RUNNING' },
            { label: 'Retro Heritage Trainers', href: '/products?sport=LIFESTYLE' },
            { label: 'Fold-Over Tongue Football Boots', href: '/products?sport=FOOTBALL' },
            { label: 'Max Cushion Long Run Daily', href: '/products?sport=RUNNING' },
          ],
        },
        {
          title: 'Iconic Models',
          links: [
            { label: 'Adidas Adizero Prime X', href: '/products/adidas-adizero-prime-x-strung' },
            { label: 'Adidas Samba OG Leather', href: '/products/adidas-samba-og-core-leather' },
            { label: 'New Balance 990v6 Made in USA', href: '/products/new-balance-990v6-made-in-usa' },
            { label: 'Nike Dunk Low Panda', href: '/products/nike-dunk-low-retro-panda' },
          ],
        },
      ],
      featuredBanner: {
        title: 'Adidas Predator Elite FT',
        tag: 'BALL MASTERY',
        image: 'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?w=600&q=80',
        href: '/products/adidas-predator-elite-ft-firm-ground',
      },
    },
    SPORTS: {
      columns: [
        {
          title: 'Running',
          links: [
            { label: 'Carbon Racing Shoes', href: '/products?sport=RUNNING' },
            { label: 'AeroSwift Singlets & Split Shorts', href: '/products?sport=RUNNING' },
            { label: 'Aerocool Running Caps', href: '/products?sport=RUNNING' },
          ],
        },
        {
          title: 'Football',
          links: [
            { label: 'Gripknit FG Boots', href: '/products?sport=FOOTBALL' },
            { label: 'Official Match Balls (FIFA Quality)', href: '/products?sport=FOOTBALL' },
            { label: 'Carbon Shin Guards', href: '/products?sport=FOOTBALL' },
          ],
        },
        {
          title: 'Training & Basketball',
          links: [
            { label: 'High-Top Court Shoes', href: '/products?sport=BASKETBALL' },
            { label: 'Metcon Strength Trainers', href: '/products?sport=TRAINING' },
            { label: 'Pro Wrist Wraps & Gym Bags', href: '/products?sport=ACCESSORIES' },
          ],
        },
      ],
      featuredBanner: {
        title: 'Engineered For Performance',
        tag: 'SPORTS EXCELLENCE',
        image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&q=80',
        href: '/products',
      },
    },
  };

  const current = menuConfig[activeTab];
  if (!current) return null;

  return (
    <div
      onMouseLeave={onClose}
      className="absolute top-full left-0 w-full bg-surface border-b border-border shadow-dropdown z-40 animate-fade-in"
    >
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-10">
        <div className="grid grid-cols-12 gap-8">
          {/* Link Columns */}
          <div className="col-span-8 grid grid-cols-3 gap-8">
            {current.columns.map((col, idx) => (
              <div key={idx} className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
                  {col.title}
                </h4>
                <ul className="space-y-2.5">
                  {col.links.map((link, lIdx) => (
                    <li key={lIdx}>
                      <Link
                        href={link.href}
                        onClick={onClose}
                        className="text-sm font-medium text-foreground-secondary hover:text-black transition-colors block"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Featured Drop Banner */}
          <div className="col-span-4 pl-4 border-l border-border">
            <Link
              href={current.featuredBanner.href}
              onClick={onClose}
              className="group block relative rounded-card overflow-hidden bg-bg-secondary aspect-[16/10]"
            >
              <Image
                src={current.featuredBanner.image}
                alt={current.featuredBanner.title}
                fill
                className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-5 flex flex-col justify-end">
                <span className="text-[10px] font-mono font-bold tracking-widest text-zinc-300 uppercase">
                  {current.featuredBanner.tag}
                </span>
                <h5 className="text-base font-bold text-white mt-1 group-hover:underline">
                  {current.featuredBanner.title}
                </h5>
                <div className="flex items-center gap-1 text-xs font-semibold text-white mt-2">
                  Shop Now <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
