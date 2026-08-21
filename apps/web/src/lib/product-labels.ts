import {
  CouponType,
  Gender,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  ProductStatus,
  ReturnStatus,
  ShippingMethod,
  SportCategory,
} from '@apexcore/types';

export const SPORT_LABELS: Record<SportCategory, string> = {
  [SportCategory.RUNNING]: 'Chạy bộ',
  [SportCategory.FOOTBALL]: 'Bóng đá',
  [SportCategory.BASKETBALL]: 'Bóng rổ',
  [SportCategory.TRAINING]: 'Tập luyện',
  [SportCategory.LIFESTYLE]: 'Phong cách thường ngày',
  [SportCategory.ACCESSORIES]: 'Phụ kiện',
};

export const GENDER_LABELS: Record<Gender, string> = {
  [Gender.MEN]: 'Nam',
  [Gender.WOMEN]: 'Nữ',
  [Gender.UNISEX]: 'Dùng chung',
  [Gender.KIDS]: 'Trẻ em',
};

export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  [ProductStatus.DRAFT]: 'Bản nháp',
  [ProductStatus.ACTIVE]: 'Đang bán',
  [ProductStatus.OUT_OF_STOCK]: 'Tạm hết hàng',
  [ProductStatus.ARCHIVED]: 'Lưu trữ',
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  [OrderStatus.PENDING]: 'Chờ xác nhận',
  [OrderStatus.CONFIRMED]: 'Đã xác nhận',
  [OrderStatus.PROCESSING]: 'Đang xử lý',
  [OrderStatus.READY_TO_SHIP]: 'Sẵn sàng giao',
  [OrderStatus.SHIPPING]: 'Đang giao',
  [OrderStatus.DELIVERED]: 'Đã giao',
  [OrderStatus.COMPLETED]: 'Hoàn tất',
  [OrderStatus.CANCELLED]: 'Đã hủy',
  [OrderStatus.RETURN_REQUESTED]: 'Đã yêu cầu đổi trả',
  [OrderStatus.RETURNED]: 'Đã hoàn trả',
  [OrderStatus.REFUNDED]: 'Đã hoàn tiền',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  [PaymentMethod.COD]: 'Thanh toán khi nhận hàng',
  [PaymentMethod.CREDIT_CARD]: 'Thẻ thanh toán',
  [PaymentMethod.VNPAY]: 'VNPay',
  [PaymentMethod.MOMO]: 'MoMo',
  [PaymentMethod.STRIPE]: 'Thanh toán trực tuyến',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  [PaymentStatus.UNPAID]: 'Chưa thanh toán',
  [PaymentStatus.PENDING]: 'Chờ thanh toán',
  [PaymentStatus.PAID]: 'Đã thanh toán',
  [PaymentStatus.FAILED]: 'Thanh toán thất bại',
  [PaymentStatus.CANCELLED]: 'Đã hủy',
  [PaymentStatus.REFUND_PENDING]: 'Chờ hoàn tiền',
  [PaymentStatus.REFUNDED]: 'Đã hoàn tiền',
};

export const SHIPPING_METHOD_LABELS: Record<ShippingMethod, string> = {
  [ShippingMethod.STANDARD]: 'Giao hàng tiêu chuẩn',
  [ShippingMethod.EXPRESS]: 'Giao hàng hỏa tốc',
};

export const COUPON_TYPE_LABELS: Record<CouponType, string> = {
  [CouponType.PERCENTAGE]: 'Giảm theo phần trăm',
  [CouponType.FIXED_AMOUNT]: 'Giảm theo số tiền cố định',
  [CouponType.FREE_SHIPPING]: 'Miễn phí vận chuyển',
};

export const RETURN_STATUS_LABELS: Record<ReturnStatus, string> = {
  [ReturnStatus.REQUESTED]: 'Đã yêu cầu',
  [ReturnStatus.APPROVED]: 'Đã chấp nhận',
  [ReturnStatus.REJECTED]: 'Đã từ chối',
  [ReturnStatus.RECEIVED]: 'Đã nhận hàng trả',
  [ReturnStatus.REFUNDED]: 'Đã hoàn tiền',
  [ReturnStatus.CLOSED]: 'Đã kết thúc',
};
