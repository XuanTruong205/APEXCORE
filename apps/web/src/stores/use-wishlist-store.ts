import { create } from 'zustand';
import { WishlistItem } from '@apexcore/types';
import { api } from '../lib/api-client';

interface WishlistState {
  items: WishlistItem[];
  isLoading: boolean;
  itemIds: Set<string>;
  fetchWishlist: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<{ success: boolean; added: boolean; message?: string }>;
  isWishlisted: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  items: [],
  isLoading: false,
  itemIds: new Set<string>(),

  fetchWishlist: async () => {
    try {
      set({ isLoading: true });
      const res = await api.get<any>('/wishlist');
      if (res.success && res.data) {
        const items = res.data.items || [];
        const ids = new Set<string>(items.map((i: any) => i.productId));
        set({ items, itemIds: ids, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  toggleWishlist: async (productId: string) => {
    try {
      const res = await api.post<{ added: boolean; message: string }>(`/wishlist/${productId}`);
      if (res.success && res.data) {
        const { added } = res.data;
        const currentIds = new Set(get().itemIds);
        if (added) {
          currentIds.add(productId);
        } else {
          currentIds.delete(productId);
        }
        set({ itemIds: currentIds });
        get().fetchWishlist();
        return { success: true, added, message: res.data.message };
      }
      return { success: false, added: false, message: res.message || 'Không thể cập nhật danh sách yêu thích' };
    } catch (err: any) {
      return { success: false, added: false, message: err.message || 'Không thể cập nhật danh sách yêu thích' };
    }
  },

  isWishlisted: (productId: string) => {
    return get().itemIds.has(productId);
  },
}));
