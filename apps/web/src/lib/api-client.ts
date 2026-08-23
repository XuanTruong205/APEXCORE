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
  'Invalid email format': 'Định dạng email không hợp lệ',
  'Email is required': 'Vui lòng nhập địa chỉ email',
  'Password is required': 'Vui lòng nhập mật khẩu',
  'Full name is required': 'Vui lòng nhập họ và tên',
  'Refresh token is required': 'Thiếu thông tin phiên đăng nhập',
  'New password must be at least 6 characters': 'Mật khẩu mới phải có ít nhất 6 ký tự',
  'Address not found': 'Không tìm thấy địa chỉ',
  'Address not found or unauthorized': 'Không tìm thấy địa chỉ hoặc bạn không có quyền truy cập',
  'You do not have permission to modify this address': 'Bạn không có quyền chỉnh sửa địa chỉ này',
  'Product not found': 'Không tìm thấy sản phẩm',
  'Product variant is currently out of stock': 'Biến thể sản phẩm hiện đã hết hàng',
  'Selected product variant is inactive or unavailable': 'Biến thể sản phẩm đã ngừng bán hoặc không còn khả dụng',
  Unauthorized: 'Vui lòng đăng nhập để tiếp tục',
  'A valid Idempotency-Key header is required': 'Không thể khởi tạo giao dịch đặt hàng an toàn. Vui lòng thử lại.',
  'Online payments are disabled until a real payment gateway is configured': 'Thanh toán trực tuyến hiện chưa được kích hoạt',
  'Cart item not found': 'Không tìm thấy sản phẩm trong giỏ hàng',
  'Your shopping cart is empty': 'Giỏ hàng của bạn đang trống',
  'Order not found': 'Không tìm thấy đơn hàng',
  'Order not found or unauthorized': 'Không tìm thấy đơn hàng hoặc bạn không có quyền truy cập',
  'Unauthorized access to this order': 'Bạn không có quyền truy cập đơn hàng này',
  'Paid orders require the refund workflow': 'Đơn hàng đã thanh toán cần được xử lý theo quy trình hoàn tiền',
  'Carrier and tracking number are required before shipping': 'Cần có đơn vị vận chuyển và mã theo dõi trước khi giao hàng',
  'Notification not found': 'Không tìm thấy thông báo',
  'Review not found': 'Không tìm thấy đánh giá',
  'Return request not found': 'Không tìm thấy yêu cầu đổi trả',
  'This coupon has expired': 'Mã giảm giá đã hết hạn',
  'This promotion has not started yet': 'Chương trình khuyến mãi chưa bắt đầu',
  'Coupon usage limit has been reached': 'Mã giảm giá đã hết lượt sử dụng',
  'Coupon code is required': 'Vui lòng nhập mã giảm giá',
  'A product can only have one primary image': 'Mỗi sản phẩm chỉ có thể có một ảnh đại diện',
  'Network request failed': 'Không thể kết nối đến máy chủ. Vui lòng thử lại.',
  'Failed to fetch': 'Không thể kết nối đến máy chủ. Vui lòng thử lại.',
};

export function getUserFriendlyMessage(message?: unknown, fallback = 'Đã có lỗi xảy ra. Vui lòng thử lại.') {
  if (typeof message !== 'string' || !message.trim()) return fallback;
  if (MESSAGE_TRANSLATIONS[message]) return MESSAGE_TRANSLATIONS[message];

  const productSlug = message.match(/^Product with slug '(.+)' (not found|already exists)$/);
  if (productSlug) return productSlug[2] === 'not found' ? 'Không tìm thấy sản phẩm' : 'Đường dẫn sản phẩm này đã tồn tại';

  if (/^Category with slug '.+' not found$/.test(message)) return 'Không tìm thấy danh mục';
  if (/^Brand with slug '.+' not found$/.test(message)) return 'Không tìm thấy thương hiệu';
  if (/^Coupon '.+' is invalid or expired$/.test(message)) return 'Mã giảm giá không hợp lệ hoặc đã hết hạn';
  if (/^Coupon with code '.+' already exists$/.test(message)) return 'Mã giảm giá này đã tồn tại';
  if (/^Only \d+ units available in stock$/.test(message)) return message.replace(/^Only (\d+) units available in stock$/, 'Chỉ còn $1 sản phẩm trong kho');
  if (/^Cannot cancel order with status '.+'$/.test(message)) return 'Không thể hủy đơn hàng ở trạng thái hiện tại';
  if (/^Item '.+' is unavailable$/.test(message)) return 'Một sản phẩm trong đơn hàng không còn khả dụng';

  return message;
}

class ApiClient {
  private refreshPromise: Promise<string | null> | null = null;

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

  private clearTokens() {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('apexcore_access_token');
    localStorage.removeItem('apexcore_refresh_token');
  }

  private refreshAccessToken(refreshToken: string): Promise<string | null> {
    if (this.refreshPromise) return this.refreshPromise;

    this.refreshPromise = fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || !data.success || !data.data?.accessToken) {
          this.clearTokens();
          return null;
        }

        this.setTokens(data.data.accessToken, data.data.refreshToken);
        return data.data.accessToken as string;
      })
      .catch(() => {
        this.clearTokens();
        return null;
      })
      .finally(() => {
        this.refreshPromise = null;
      });

    return this.refreshPromise;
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
          const renewedAccessToken = await this.refreshAccessToken(refreshToken);
          if (renewedAccessToken) {
            return this.request<T>(endpoint, {
              ...options,
              headers: {
                ...options.headers,
                Authorization: `Bearer ${renewedAccessToken}`,
              },
            });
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

  post<T>(endpoint: string, body?: unknown, options?: RequestInit) {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  patch<T>(endpoint: string, body?: unknown, options?: RequestInit) {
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
