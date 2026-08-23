'use client';

import { memo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { Product } from '@apexcore/types';
import { formatVND, calculateDiscount, cn } from '../../lib/utils';
import { useWishlistStore } from '../../stores/use-wishlist-store';
import { useCartStore } from '../../stores/use-cart-store';
import { useAuthStore } from '../../stores/use-auth-store';
import { useRouter } from 'next/navigation';
import { RatingStars } from './rating-stars';
import { toast } from 'sonner';
import { SPORT_LABELS } from '../../lib/product-labels';

interface ProductCardProps {
  product: Product;
  className?: string;
  priority?: boolean;
}

export const ProductCard = memo(function ProductCard({ product, className, priority = false }: ProductCardProps) {
  const router = useRouter();
  const [isHovered, setIsHovered] = useState(false);
  const [addingVariantId, setAddingVariantId] = useState<string | null>(null);

  const isWishlisted = useWishlistStore((s) => s.isWishlisted(product.id));
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);
  const addItem = useCartStore((s) => s.addItem);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const primaryImage = product.images.find((i) => i.isPrimary)?.url || product.images[0]?.url || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80';
  const hoverImage = product.images[1]?.url || primaryImage;

  const discount = calculateDiscount(product.basePrice, product.salePrice);
  const displayPrice = product.salePrice ?? product.basePrice;

  // Extract unique active sizes for quick add
  const availableVariants = product.variants?.filter((v) => v.stock - v.reservedStock > 0) || [];
  const uniqueSizes = Array.from(
    new Map(availableVariants.map((v) => [v.size.code, v])).values(),
  ).slice(0, 5);

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const res = await toggleWishlist(product.id);
    if (res.success) {
      toast.success(res.added ? 'Đã thêm vào danh sách yêu thích' : 'Đã xóa khỏi danh sách yêu thích');
    } else {
      toast.error(res.message || 'Không thể cập nhật danh sách yêu thích');
    }
  };

  const handleQuickAdd = async (e: React.MouseEvent, variantId: string, sizeName: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.info('Đăng nhập để thêm sản phẩm vào giỏ hàng');
      router.push(`/login?redirect=${encodeURIComponent(`/products/${product.slug}`)}`);
      return;
    }
    setAddingVariantId(variantId);
    const res = await addItem(variantId, 1);
    setAddingVariantId(null);
    if (res.success) {
      toast.success(`Đã thêm ${product.name} (${sizeName}) vào giỏ hàng`);
    } else {
      toast.error(res.message || 'Không thể thêm sản phẩm');
    }
  };

  return (
    <div
      className={cn(
        'group apex-interactive-card relative flex flex-col overflow-hidden rounded-card border border-border bg-surface',
        className,
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Product Image & Badges */}
      <Link
        href={`/products/${product.slug}`}
        className="fera-sheen relative block aspect-[4/4.35] w-full bg-bg-secondary"
      >
        <Image
          src={isHovered && hoverImage ? hoverImage : primaryImage}
          alt={product.name}
          fill
          priority={priority}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {discount > 0 && (
            <span className="bg-primary text-white font-bold text-[11px] px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
              -{discount}%
            </span>
          )}
          {product.isNew && discount === 0 && (
            <span className="bg-primary text-white font-medium text-[11px] px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
              Mới
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={handleToggleWishlist}
          aria-label="Thêm vào danh sách yêu thích"
          className={cn(
            'absolute top-3 right-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur-sm transition-all duration-200 hover:scale-110 active:scale-95',
            isWishlisted ? 'text-brand fill-brand' : 'text-zinc-700 hover:text-foreground',
          )}
        >
          <Heart className={cn('w-4 h-4', isWishlisted && 'fill-current text-brand')} />
        </button>

        {/* Quick Add Overlay on Hover */}
        {uniqueSizes.length > 0 && (
          <div className="absolute inset-x-2 bottom-2 z-10 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 hidden md:block">
            <div className="bg-white/95 backdrop-blur-md rounded-btn p-2 shadow-card border border-border">
              <p className="text-[10px] font-bold text-foreground-muted uppercase tracking-wider text-center mb-1.5">
                Thêm nhanh theo cỡ
              </p>
              <div className="flex items-center justify-center gap-1.5">
                {uniqueSizes.map((variant) => (
                  <button
                    key={variant.id}
                    disabled={addingVariantId === variant.id}
                    onClick={(e) => handleQuickAdd(e, variant.id, variant.size.name)}
                    className="rounded-input border border-border bg-bg-soft px-2 py-1 text-xs font-semibold transition-colors duration-150 hover:bg-brand hover:text-white disabled:opacity-50"
                  >
                    {variant.size.name.replace(' EU', '')}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Link>

      {/* Product Details */}
      <div className="flex flex-1 flex-col px-4 pb-4 pt-3.5">
        <div className="mb-1 flex min-w-0 items-center justify-between gap-2">
          <span className="min-w-0 truncate text-[11px] font-semibold uppercase tracking-[0.12em] text-foreground-muted">
            {product.brand?.name} • {SPORT_LABELS[product.sport]}
          </span>
          <RatingStars className="shrink-0" rating={product.avgRating ?? 0} count={product.reviewCount} />
        </div>

        <Link href={`/products/${product.slug}`} className="block transition-colors group-hover:text-brand">
          <h3 className="text-base font-semibold text-foreground line-clamp-1 leading-snug">
            {product.name}
          </h3>
        </Link>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-base font-bold text-foreground">
            {formatVND(displayPrice)}
          </span>
          {product.salePrice && (
            <span className="text-xs text-foreground-muted line-through">
              {formatVND(product.basePrice)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
});
