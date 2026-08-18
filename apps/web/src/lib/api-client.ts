import { ApiResponse } from '@apexcore/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

const MESSAGE_TRANSLATIONS: Record<string, string> = {
  Success: 'Thành công',
  'Invalid email or password': 'Email hoặc mật khẩu không đúng',
  'Account has been disabled': 'Tài khoản đã bị vô hiệu hóa',
  'Email is already registered': 'Địa chỉ email này đã được đăng ký',
  'Invalid or expired refresh token': 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại',
  'Refresh token replay detected': 'Phiên đăng nhập không còn hợp lệ, vui lòng đăng nhập lại',
  'User not found': 'Không tìm thấy tài khoản',
  'Current password is incorrect': 'Mật khẩu hiện tại không đúng',
  'Password must be at least 6 characters': 'Mật khẩu phải có ít nhất 6 ký tự',
  'Network request failed': 'Không thể kết nối đến máy chủ. Vui lòng thử lại.',
  'Failed to fetch': 'Không thể kết nối đến máy chủ. Vui lòng thử lại.',
};

export function getUserFriendlyMessage(message?: unknown, fallback = 'Đã có lỗi xảy ra. Vui lòng thử lại.') {
  if (typeof message !== 'string' || !message.trim()) return fallback;
  return MESSAGE_TRANSLATIONS[message] || message;
}

class ApiClient {
  private getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('apexcore_access_token');
  }

  private setTokens(accessToken: string, refreshToken?: string) {
    if (typeof window === 'undefined') return;
    localStorage.setItem('apexcore_access_token', accessToken);
    if (refreshToken) {
      localStorage.setItem('apexcore_refresh_token', refreshToken);
    }
  }

  async request<T>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<ApiResponse<T>> {
    const url = `${API_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
    const token = this.getAccessToken();

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      // Handle 401 Unauthorized token refresh
      if (response.status === 401 && typeof window !== 'undefined') {
        const refreshToken = localStorage.getItem('apexcore_refresh_token');
        if (refreshToken && !endpoint.includes('/auth/refresh')) {
          try {
            const refreshRes = await fetch(`${API_URL}/auth/refresh`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ refreshToken }),
            });
            const refreshData = await refreshRes.json();
            if (refreshData.success && refreshData.data?.accessToken) {
              this.setTokens(refreshData.data.accessToken, refreshData.data.refreshToken);
              // Retry initial request with new access token
              return this.request<T>(endpoint, {
                ...options,
                headers: {
                  ...options.headers,
                  Authorization: `Bearer ${refreshData.data.accessToken}`,
                },
              });
            }
          } catch {
            localStorage.removeItem('apexcore_access_token');
            localStorage.removeItem('apexcore_refresh_token');
          }
        }
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(getUserFriendlyMessage(data.message, `Yêu cầu không thành công (mã ${response.status})`));
      }

      return {
        ...data,
        message: getUserFriendlyMessage(data.message, 'Thành công'),
      };
    } catch (error: any) {
      return {
        success: false,
        message: getUserFriendlyMessage(error?.message, 'Không thể kết nối đến máy chủ. Vui lòng thử lại.'),
      };
    }
  }

  get<T>(endpoint: string, options?: RequestInit) {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  post<T>(endpoint: string, body?: any, options?: RequestInit) {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  patch<T>(endpoint: string, body?: any, options?: RequestInit) {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  delete<T>(endpoint: string, options?: RequestInit) {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }
}

export const api = new ApiClient();
