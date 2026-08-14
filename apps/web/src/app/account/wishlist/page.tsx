'use client';

import Link from 'next/link';
import { Heart, ArrowRight } from 'lucide-react';
import { useWishlistStore } from '../../../stores/use-wishlist-store';
import { ProductCard } from '../../../components/ui/product-card';
import { Button } from '../../../components/ui/button';

export default function WishlistPage() {
  const items = useWishlistStore((s) => s.items);

  if (items.length === 0) {
    return (
      <div className="p-12 rounded-card border border-border bg-surface text-center space-y-4">
        <div className="w-14 h-14 rounded-full bg-bg-soft mx-auto flex items-center justify-center">
          <Heart className="w-7 h-7 text-foreground-muted" />
        </div>
        <h3 className="text-base font-bold uppercase text-foreground">Your wishlist is empty</h3>
        <p className="text-xs text-foreground-muted max-w-xs mx-auto">
          Save your favorite marathon shoes, football boots, and apparel here for quick access later.
        </p>
        <Link href="/products">
          <Button size="md" className="text-xs uppercase font-bold tracking-wider">
            Explore Products
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-bold uppercase tracking-wider text-foreground">
          Saved Products ({items.length})
        </h2>
        <p className="text-xs text-foreground-muted">
          Your personalized collection of favorited sports equipment.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
        {items.map((item) => (
          <ProductCard key={item.id} product={item.product} />
        ))}
      </div>
    </div>
  );
}
