'use client';

import { useEffect, ReactNode } from 'react';
import { useAuthStore } from '../../stores/use-auth-store';
import { useCartStore } from '../../stores/use-cart-store';
import { useWishlistStore } from '../../stores/use-wishlist-store';

export function AuthProvider({ children }: { children: ReactNode }) {
  const checkAuth = useAuthStore((s) => s.checkAuth);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoading = useAuthStore((s) => s.isLoading);
  const fetchCart = useCartStore((s) => s.fetchCart);
  const resetCart = useCartStore((s) => s.resetCart);
  const fetchWishlist = useWishlistStore((s) => s.fetchWishlist);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (isLoading) return;

    if (isAuthenticated) {
      fetchCart();
      fetchWishlist();
    } else {
      resetCart();
    }
  }, [isAuthenticated, isLoading, fetchCart, fetchWishlist, resetCart]);

  return <>{children}</>;
}
