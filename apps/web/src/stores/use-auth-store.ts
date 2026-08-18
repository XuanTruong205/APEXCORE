import { create } from 'zustand';
import { User, Role } from '@apexcore/types';
import { api } from '../lib/api-client';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string; user?: User }>;
  register: (data: { email: string; password: string; fullName: string; phone?: string }) => Promise<{ success: boolean; message?: string; user?: User }>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  updateUser: (user: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  isLoading: true,
  isAuthenticated: false,
  isAdmin: false,

  login: async (email, password) => {
    try {
      set({ isLoading: true });
      const res = await api.post<any>('/auth/login', { email, password });

      if (res.success && res.data) {
        const { accessToken, refreshToken, user } = res.data;
        localStorage.setItem('apexcore_access_token', accessToken);
        localStorage.setItem('apexcore_refresh_token', refreshToken);

        const isAdmin = user.role === Role.ADMIN || user.role === Role.SUPER_ADMIN || user.role === Role.STAFF;
        set({
          user,
          accessToken,
          isAuthenticated: true,
          isAdmin,
          isLoading: false,
        });
        return { success: true, user };
      }
      set({ isLoading: false });
      return { success: false, message: res.message || 'Email hoặc mật khẩu không đúng' };
    } catch (err: any) {
      set({ isLoading: false });
      return { success: false, message: err.message };
    }
  },

  register: async (data) => {
    try {
      set({ isLoading: true });
      const res = await api.post<any>('/auth/register', data);

      if (res.success && res.data) {
        const { accessToken, refreshToken, user } = res.data;
        localStorage.setItem('apexcore_access_token', accessToken);
        localStorage.setItem('apexcore_refresh_token', refreshToken);

        const isAdmin = user.role === Role.ADMIN || user.role === Role.SUPER_ADMIN || user.role === Role.STAFF;
        set({
          user,
          accessToken,
          isAuthenticated: true,
          isAdmin,
          isLoading: false,
        });
      return { success: true, user };
      }
      set({ isLoading: false });
      return { success: false, message: res.message || 'Không thể tạo tài khoản' };
    } catch (err: any) {
      set({ isLoading: false });
      return { success: false, message: err.message };
    }
  },

  logout: async () => {
    try {
      if (get().isAuthenticated) {
        await api.post('/auth/logout');
      }
    } finally {
      localStorage.removeItem('apexcore_access_token');
      localStorage.removeItem('apexcore_refresh_token');
      set({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isAdmin: false,
        isLoading: false,
      });
    }
  },

  checkAuth: async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('apexcore_access_token') : null;
    if (!token) {
      set({ user: null, accessToken: null, isAuthenticated: false, isAdmin: false, isLoading: false });
      return;
    }

    try {
      const res = await api.get<User>('/auth/me');
      if (res.success && res.data) {
        const user = res.data;
        const isAdmin = user.role === Role.ADMIN || user.role === Role.SUPER_ADMIN || user.role === Role.STAFF;
        set({
          user,
          accessToken: token,
          isAuthenticated: true,
          isAdmin,
          isLoading: false,
        });
      } else {
        set({ user: null, accessToken: null, isAuthenticated: false, isAdmin: false, isLoading: false });
      }
    } catch {
      set({ user: null, accessToken: null, isAuthenticated: false, isAdmin: false, isLoading: false });
    }
  },

  updateUser: (updatedFields) => {
    const current = get().user;
    if (current) {
      set({ user: { ...current, ...updatedFields } });
    }
  },
}));
