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
          title: 'Giày',
          links: [
            { label: 'Tất cả giày nam', href: '/products?gender=MEN' },
            { label: 'Chạy bộ & Marathon', href: '/products?gender=MEN&sport=RUNNING' },
            { label: 'Giày đinh bóng đá', href: '/products?gender=MEN&sport=FOOTBALL' },
            { label: 'Giày bóng rổ', href: '/products?gender=MEN&sport=BASKETBALL' },
            { label: 'Giày CrossFit & gym', href: '/products?gender=MEN&sport=TRAINING' },
            { label: 'Giày phong cách đường phố', href: '/products?gender=MEN&sport=LIFESTYLE' },
          ],
        },
        {
          title: 'Trang phục',
          links: [
            { label: 'Áo thun & áo tập hiệu năng cao', href: '/products?gender=MEN' },
            { label: 'Quần chạy & quần bó tập luyện', href: '/products?gender=MEN' },
            { label: 'Áo hoodie dày dặn', href: '/products?gender=MEN' },
            { label: 'Lớp áo nén cơ', href: '/products?gender=MEN' },
            { label: 'Áo khoác gió & bộ thể thao', href: '/products?gender=MEN' },
          ],
        },
        {
          title: 'Mua theo thương hiệu',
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
        tag: 'SẢN PHẨM MỚI RA MẮT',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80',
        href: '/products/apex-carbon-velocity-pro',
      },
    },
    WOMEN: {
      columns: [
        {
          title: 'Giày',
          links: [
            { label: 'Tất cả giày nữ', href: '/products?gender=WOMEN' },
            { label: 'Chạy bộ & Marathon', href: '/products?gender=WOMEN&sport=RUNNING' },
            { label: 'Giày gym & studio', href: '/products?gender=WOMEN&sport=TRAINING' },
            { label: 'Giày phong cách thường ngày', href: '/products?gender=WOMEN&sport=LIFESTYLE' },
            { label: 'Giày chạy địa hình & leo núi', href: '/products?gender=WOMEN' },
          ],
        },
        {
          title: 'Trang phục',
          links: [
            { label: 'Quần legging cạp cao Sculpt', href: '/products?gender=WOMEN' },
            { label: 'Áo ngực thể thao không đường may', href: '/products?gender=WOMEN' },
            { label: 'Áo hoodie lửng dáng rộng', href: '/products?gender=WOMEN' },
            { label: 'Áo chạy thoáng khí', href: '/products?gender=WOMEN' },
            { label: 'Quần tập & bộ đạp xe', href: '/products?gender=WOMEN' },
          ],
        },
        {
          title: 'Bộ sưu tập nổi bật',
          links: [
            { label: 'Bộ sưu tập Apex Sculpt & Contour', href: '/products?gender=WOMEN' },
            { label: 'Gói trang bị sẵn sàng marathon', href: '/products?gender=WOMEN&sport=RUNNING' },
            { label: 'Thiết yếu đơn sắc trung tính', href: '/products?gender=WOMEN' },
          ],
        },
      ],
      featuredBanner: {
        title: 'CoreSeamless Studio Series',
        tag: 'THỂ HÌNH CAO CẤP',
        image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600&q=80',
        href: '/products/apex-sculpthigh-compression-leggings',
      },
    },
    SHOES: {
      columns: [
        {
          title: 'Theo môn thể thao',
          links: [
            { label: 'Marathon & chạy đường bằng', href: '/products?sport=RUNNING' },
            { label: 'Giày đinh bóng đá sân cỏ tự nhiên', href: '/products?sport=FOOTBALL' },
            { label: 'Giày bóng rổ sân đấu', href: '/products?sport=BASKETBALL' },
            { label: 'Ổn định cho CrossFit & gym', href: '/products?sport=TRAINING' },
            { label: 'Giày đường phố kinh điển', href: '/products?sport=LIFESTYLE' },
          ],
        },
        {
          title: 'Kiểu dáng thịnh hành',
          links: [
            { label: 'Giày marathon sợi carbon', href: '/products?sport=RUNNING' },
            { label: 'Giày tập phong cách cổ điển', href: '/products?sport=LIFESTYLE' },
            { label: 'Giày bóng đá lưỡi gà gập', href: '/products?sport=FOOTBALL' },
            { label: 'Đệm tối đa chạy dài hằng ngày', href: '/products?sport=RUNNING' },
          ],
        },
        {
          title: 'Mẫu biểu tượng',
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
        tag: 'LÀM CHỦ TRÁI BÓNG',
        image: 'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?w=600&q=80',
        href: '/products/adidas-predator-elite-ft-firm-ground',
      },
    },
    SPORTS: {
      columns: [
        {
          title: 'Chạy bộ',
          links: [
            { label: 'Giày đua tấm carbon', href: '/products?sport=RUNNING' },
            { label: 'Áo ba lỗ & quần chạy AeroSwift', href: '/products?sport=RUNNING' },
            { label: 'Mũ chạy Aerocool', href: '/products?sport=RUNNING' },
          ],
        },
        {
          title: 'Bóng đá',
          links: [
            { label: 'Giày đinh sân cỏ Gripknit', href: '/products?sport=FOOTBALL' },
            { label: 'Bóng thi đấu chính thức (chuẩn FIFA)', href: '/products?sport=FOOTBALL' },
            { label: 'Bảo vệ ống đồng carbon', href: '/products?sport=FOOTBALL' },
          ],
        },
        {
          title: 'Tập luyện & bóng rổ',
          links: [
            { label: 'Giày bóng rổ cổ cao', href: '/products?sport=BASKETBALL' },
            { label: 'Giày tập sức mạnh Metcon', href: '/products?sport=TRAINING' },
            { label: 'Quấn cổ tay & túi gym chuyên dụng', href: '/products?sport=ACCESSORIES' },
          ],
        },
      ],
      featuredBanner: {
        title: 'Thiết kế cho hiệu năng',
        tag: 'XUẤT SẮC THỂ THAO',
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
                        className="text-sm font-medium text-foreground-secondary hover:text-foreground transition-colors block"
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
                sizes="(min-width: 1024px) 30vw, 100vw"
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
                  Mua ngay <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
