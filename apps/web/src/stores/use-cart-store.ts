import { create } from 'zustand';
import { Cart, CartItem } from '@apexcore/types';
import { api } from '../lib/api-client';

interface CartState {
  cart: Cart | null;
  items: CartItem[];
  subtotal: number;
  itemCount: number;
  isLoading: boolean;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  fetchCart: () => Promise<void>;
  addItem: (variantId: string, quantity?: number) => Promise<{ success: boolean; message?: string }>;
  updateQuantity: (itemId: string, quantity: number) => Promise<{ success: boolean; message?: string }>;
  removeItem: (itemId: string) => Promise<{ success: boolean; message?: string }>;
  clearCart: () => Promise<void>;
}

export const useCartStore = create<CartState>((set, get) => ({
  cart: null,
  items: [],
  subtotal: 0,
  itemCount: 0,
  isLoading: false,
  isDrawerOpen: false,

  openDrawer: () => set({ isDrawerOpen: true }),
  closeDrawer: () => set({ isDrawerOpen: false }),
  toggleDrawer: () => set((s) => ({ isDrawerOpen: !s.isDrawerOpen })),

  fetchCart: async () => {
    try {
      set({ isLoading: true });
      const res = await api.get<Cart>('/cart');
      if (res.success && res.data) {
        set({
          cart: res.data,
          items: res.data.items || [],
          subtotal: res.data.subtotal || 0,
          itemCount: res.data.itemCount || 0,
          isLoading: false,
        });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  addItem: async (variantId: string, quantity = 1) => {
    try {
      const res = await api.post<Cart>('/cart/items', { variantId, quantity });
      if (res.success && res.data) {
        set({
          cart: res.data,
          items: res.data.items || [],
          subtotal: res.data.subtotal || 0,
          itemCount: res.data.itemCount || 0,
          isDrawerOpen: true, // Automatically open drawer for instant positive feedback
        });
        return { success: true, message: 'Added to cart' };
      }
      return { success: false, message: res.message || 'Failed to add item' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Error adding item to cart' };
    }
  },

  updateQuantity: async (itemId: string, quantity: number) => {
    try {
      const res = await api.patch<Cart>(`/cart/items/${itemId}`, { quantity });
      if (res.success && res.data) {
        set({
          cart: res.data,
          items: res.data.items || [],
          subtotal: res.data.subtotal || 0,
          itemCount: res.data.itemCount || 0,
        });
        return { success: true };
      }
      return { success: false, message: res.message };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  },

  removeItem: async (itemId: string) => {
    try {
      const res = await api.delete<Cart>(`/cart/items/${itemId}`);
      if (res.success && res.data) {
        set({
          cart: res.data,
          items: res.data.items || [],
          subtotal: res.data.subtotal || 0,
          itemCount: res.data.itemCount || 0,
        });
        return { success: true };
      }
      return { success: false, message: res.message };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  },

  clearCart: async () => {
    try {
      const res = await api.delete<Cart>('/cart');
      if (res.success && res.data) {
        set({
          cart: res.data,
          items: [],
          subtotal: 0,
          itemCount: 0,
        });
      }
    } catch {
      // ignore
    }
  },
}));
