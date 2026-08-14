// ============================================================================
// APEXCORE SHARED DOMAIN ENUMS & TYPES
// ============================================================================

// ----------------------------------------------------------------------------
// 1. Enums
// ----------------------------------------------------------------------------
export enum Role {
  CUSTOMER = 'CUSTOMER',
  STAFF = 'STAFF',
  ADMIN = 'ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN',
}

export enum Gender {
  MEN = 'MEN',
  WOMEN = 'WOMEN',
  UNISEX = 'UNISEX',
  KIDS = 'KIDS',
}

export enum SportCategory {
  RUNNING = 'RUNNING',
  FOOTBALL = 'FOOTBALL',
  BASKETBALL = 'BASKETBALL',
  TRAINING = 'TRAINING',
  LIFESTYLE = 'LIFESTYLE',
  ACCESSORIES = 'ACCESSORIES',
}

export enum ProductStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  ARCHIVED = 'ARCHIVED',
  OUT_OF_STOCK = 'OUT_OF_STOCK',
}

export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  PROCESSING = 'PROCESSING',
  READY_TO_SHIP = 'READY_TO_SHIP',
  SHIPPING = 'SHIPPING',
  DELIVERED = 'DELIVERED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  RETURN_REQUESTED = 'RETURN_REQUESTED',
  RETURNED = 'RETURNED',
  REFUNDED = 'REFUNDED',
}

export enum PaymentMethod {
  COD = 'COD',
  CREDIT_CARD = 'CREDIT_CARD',
  VNPAY = 'VNPAY',
  MOMO = 'MOMO',
  STRIPE = 'STRIPE',
}

export enum PaymentStatus {
  UNPAID = 'UNPAID',
  PENDING = 'PENDING',
  PAID = 'PAID',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
  REFUND_PENDING = 'REFUND_PENDING',
  REFUNDED = 'REFUNDED',
}

export enum ShippingMethod {
  STANDARD = 'STANDARD',
  EXPRESS = 'EXPRESS',
}

export enum CouponType {
  PERCENTAGE = 'PERCENTAGE',
  FIXED_AMOUNT = 'FIXED_AMOUNT',
  FREE_SHIPPING = 'FREE_SHIPPING',
}

export enum InventoryTransactionType {
  IMPORT = 'IMPORT',
  ORDER = 'ORDER',
  CANCEL = 'CANCEL',
  RETURN = 'RETURN',
  ADJUSTMENT = 'ADJUSTMENT',
}

export enum ReturnStatus {
  REQUESTED = 'REQUESTED',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  RECEIVED = 'RECEIVED',
  REFUNDED = 'REFUNDED',
  CLOSED = 'CLOSED',
}

export enum NotificationType {
  ORDER_CREATED = 'ORDER_CREATED',
  ORDER_CONFIRMED = 'ORDER_CONFIRMED',
  ORDER_SHIPPED = 'ORDER_SHIPPED',
  ORDER_DELIVERED = 'ORDER_DELIVERED',
  PAYMENT_SUCCESS = 'PAYMENT_SUCCESS',
  PAYMENT_FAILED = 'PAYMENT_FAILED',
  RETURN_APPROVED = 'RETURN_APPROVED',
  RETURN_REJECTED = 'RETURN_REJECTED',
  PROMOTION = 'PROMOTION',
}

// ----------------------------------------------------------------------------
// 2. Generic API Responses
// ----------------------------------------------------------------------------
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  code?: string;
  timestamp?: string;
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: PaginationMeta;
}

// ----------------------------------------------------------------------------
// 3. User & Auth Types
// ----------------------------------------------------------------------------
export interface User {
  id: string;
  email: string;
  fullName: string;
  phone?: string | null;
  avatarUrl?: string | null;
  role: Role;
  isActive: boolean;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface Address {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  addressLine: string;
  postalCode?: string | null;
  isDefault: boolean;
  createdAt: string | Date;
  updatedAt: string | Date;
}

// ----------------------------------------------------------------------------
// 4. Product, Brand, Category, Variant Types
// ----------------------------------------------------------------------------
export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo?: string | null;
  description?: string | null;
  active: boolean;
  productCount?: number;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  image?: string | null;
  parentId?: string | null;
  parent?: Category | null;
  children?: Category[];
  active: boolean;
  productCount?: number;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface Color {
  id: string;
  name: string;
  hexCode: string;
  code: string;
}

export interface Size {
  id: string;
  name: string;
  code: string;
  displayOrder: number;
}

export interface ProductImage {
  id: string;
  productId: string;
  url: string;
  altText?: string | null;
  isPrimary: boolean;
  displayOrder: number;
}

export interface ProductVariant {
  id: string;
  productId: string;
  colorId: string;
  sizeId: string;
  sku: string;
  priceOverride?: number | null;
  stock: number;
  reservedStock: number;
  status: ProductStatus;
  color: Color;
  size: Size;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  brandId: string;
  categoryId: string;
  sport: SportCategory;
  gender: Gender;
  description: string;
  details?: string | null;
  materials?: string | null;
  basePrice: number;
  salePrice?: number | null;
  status: ProductStatus;
  isFeatured: boolean;
  isNew: boolean;
  metaTitle?: string | null;
  metaDescription?: string | null;
  brand: Brand;
  category: Category;
  images: ProductImage[];
  variants: ProductVariant[];
  avgRating: number;
  reviewCount: number;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface ProductFilterParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  brand?: string;
  sport?: SportCategory;
  gender?: Gender;
  size?: string;
  color?: string;
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  isFeatured?: boolean;
  isNew?: boolean;
  inStockOnly?: boolean;
  sort?: 'price_asc' | 'price_desc' | 'newest' | 'rating' | 'popular';
}

// ----------------------------------------------------------------------------
// 5. Cart & Wishlist Types
// ----------------------------------------------------------------------------
export interface CartItem {
  id: string;
  cartId: string;
  variantId: string;
  quantity: number;
  variant: ProductVariant & {
    product: Product;
  };
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface Cart {
  id: string;
  userId?: string | null;
  items: CartItem[];
  subtotal: number;
  itemCount: number;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface WishlistItem {
  id: string;
  userId: string;
  productId: string;
  product: Product;
  createdAt: string | Date;
}

// ----------------------------------------------------------------------------
// 6. Coupon Types
// ----------------------------------------------------------------------------
export interface Coupon {
  id: string;
  code: string;
  type: CouponType;
  value: number;
  minimumOrder?: number | null;
  maximumDiscount?: number | null;
  usageLimit?: number | null;
  usedCount: number;
  usagePerUser: number;
  startAt: string | Date;
  expiredAt: string | Date;
  active: boolean;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface CouponValidationResult {
  valid: boolean;
  code: string;
  type: CouponType;
  discountAmount: number;
  freeShipping: boolean;
  message?: string;
}

// ----------------------------------------------------------------------------
// 7. Order & Shipment Types
// ----------------------------------------------------------------------------
export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  variantId: string;
  productName: string;
  sku: string;
  image: string;
  colorName: string;
  sizeName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface ShippingAddressSnapshot {
  fullName: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  addressLine: string;
  postalCode?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  status: OrderStatus;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  shippingAddress: ShippingAddressSnapshot;
  shippingMethod: ShippingMethod;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  couponCode?: string | null;
  note?: string | null;
  items: OrderItem[];
  payment?: Payment | null;
  shipment?: Shipment | null;
  user?: User;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface Payment {
  id: string;
  orderId: string;
  method: PaymentMethod;
  gateway?: string | null;
  transactionId?: string | null;
  amount: number;
  status: PaymentStatus;
  paidAt?: string | Date | null;
  failedAt?: string | Date | null;
  refundedAt?: string | Date | null;
  metadata?: any;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface Shipment {
  id: string;
  orderId: string;
  trackingNumber: string;
  carrier: string;
  status: string;
  estimatedDelivery?: string | Date | null;
  deliveredAt?: string | Date | null;
  createdAt: string | Date;
  updatedAt: string | Date;
}

// ----------------------------------------------------------------------------
// 8. Reviews & Ratings
// ----------------------------------------------------------------------------
export interface ReviewImage {
  id: string;
  reviewId: string;
  url: string;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  status: 'PENDING' | 'APPROVED' | 'HIDDEN';
  user: {
    id: string;
    fullName: string;
    avatarUrl?: string | null;
  };
  images?: ReviewImage[];
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface ProductRatingSummary {
  avgRating: number;
  totalReviews: number;
  breakdown: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
  percentages: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

// ----------------------------------------------------------------------------
// 9. Returns & Inventory
// ----------------------------------------------------------------------------
export interface ReturnRequest {
  id: string;
  orderId: string;
  userId: string;
  reason: string;
  description?: string | null;
  status: ReturnStatus;
  requestedAt: string | Date;
  approvedAt?: string | Date | null;
  completedAt?: string | Date | null;
  order?: Order;
}

export interface InventoryTransaction {
  id: string;
  variantId: string;
  type: InventoryTransactionType;
  quantity: number;
  beforeQuantity: number;
  afterQuantity: number;
  referenceType?: string | null;
  referenceId?: string | null;
  note?: string | null;
  variant?: ProductVariant & { product: Product };
  createdAt: string | Date;
}

export interface AuditLog {
  id: string;
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: any;
  createdAt: string | Date;
}

// ----------------------------------------------------------------------------
// 10. Admin Analytics
// ----------------------------------------------------------------------------
export interface AdminAnalyticsSummary {
  revenue: number;
  revenueGrowth: number;
  totalOrders: number;
  ordersGrowth: number;
  totalCustomers: number;
  customersGrowth: number;
  averageOrderValue: number;
  aovGrowth: number;
  lowStockCount: number;
  revenueChart: { date: string; revenue: number; orders: number }[];
  recentOrders: Order[];
  topProducts: {
    id: string;
    name: string;
    slug: string;
    image: string;
    salesCount: number;
    revenue: number;
  }[];
}
