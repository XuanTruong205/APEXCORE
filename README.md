# ⚡ APEXCORE — High-Performance Athletic E-Commerce Platform

> **Production-Grade Sports E-Commerce Application & Management Console**  
> Built with **Next.js 14+ (App Router)**, **NestJS 10**, **Prisma ORM**, **PostgreSQL**, and **Tailwind CSS**.

---

## 🌟 Tổng Quan Dự Án (Project Overview)

**APEXCORE** là nền tảng thương mại điện tử chuyên biệt cho đồ thể thao hiệu năng cao (Giày chạy Marathon đệm Carbon, Giày đá bóng Firm Ground, Giày bóng rổ, Trang phục tập Gym, Phụ kiện thi đấu).

Hệ thống được thiết kế theo tiêu chuẩn kiến trúc doanh nghiệp:
- 🏗️ **Monorepo Architecture** với `npm workspaces` (`apps/web`, `apps/api`, `packages/types`).
- 🔐 **Bảo mật & Auth đa tầng**: JWT Access & Refresh Token rotation lưu trong Database, Password Bcrypt hashing, Role-based Access Control (`ADMIN`, `STAFF`, `CUSTOMER`).
- 📦 **Xử lý Đơn hàng & Kho hàng chuẩn giao dịch**: Prisma `$transaction` nguyên tử (Atomic), ngăn chặn Race condition khi nhiều người mua cùng lúc, snapshot toàn bộ thông tin sản phẩm/giá/biến thể tại thời điểm đặt hàng.
- 🔄 **Order Fulfillment State Machine**: Kiểm soát nghiêm ngặt luồng trạng thái đơn hàng (`PENDING` ➔ `CONFIRMED` ➔ `PROCESSING` ➔ `READY_TO_SHIP` ➔ `SHIPPING` ➔ `DELIVERED` ➔ `COMPLETED`).
- 📊 **Admin Operations Dashboard**: Báo cáo doanh thu thời gian thực, quản lý Catalog, điều chỉnh tồn kho (Stock Audit Trail), duyệt đánh giá và cấu hình mã giảm giá (Coupon Engine).
- 🎨 **Minimalist Sport Luxury UI/UX**: Tone màu Monochrome (Black/White/Neutral Gray), container `1400px`, hỗ trợ Mega Menu, Quick View, Cart Slide-over Drawer, Bộ lọc đồng bộ URL params.

---

## 🛠️ Công Nghệ Sử Dụng (Tech Stack)

### **Frontend (`apps/web`)**
- **Framework**: Next.js 14 / 15 (App Router, Server Components & Client Hydration)
- **Styling**: Tailwind CSS với Luxury Design System tokens (`#FFFFFF`, `#F8F8F8`, `#111111`, `#EAEAEA`)
- **State Management**: Zustand (`useCartStore`, `useAuthStore`, `useWishlistStore`)
- **Data Fetching & Cache**: TanStack React Query + Axios / Fetch Wrapper tự động refresh token
- **Icons & Notification**: Lucide React, Sonner Toaster

### **Backend (`apps/api`)**
- **Framework**: NestJS 10 (Modular Architecture, Dependency Injection)
- **ORM & Database**: Prisma ORM 5.22, PostgreSQL 16
- **Caching**: HTTP cache headers và TTL cache chống stampede trong từng API process. Redis trong Docker Compose được dự phòng cho triển khai nhiều instance.
- **Security & Validation**: Passport JWT, Class-Validator, Class-Transformer, Global Interceptors & Exception Filters
- **API Documentation**: Swagger OpenAPI (`/api/docs`)

### **Shared Packages (`packages/types`)**
- Shared TypeScript interfaces, DTOs, và Enums dùng chung cho cả Frontend và Backend.

---

## 📋 Yêu Cầu Môi Trường (Prerequisites)

- **Node.js**: Phiên bản `>= 18.18.0` (Khuyên dùng Node v20 LTS)
- **npm**: Phiên bản `>= 9.0.0`
- **Docker & Docker Compose** (để khởi chạy PostgreSQL & Redis tự động) hoặc PostgreSQL cài cục bộ.

---

## 🚀 Hướng Dẫn Cài Đặt & Chạy Dự Án (Step-by-Step Guide)

### Bước 1: Clone và Cài Đặt Dependencies

Mở Terminal tại thư mục gốc của dự án (`APEXCORE`):

```bash
# Cài đặt toàn bộ dependencies cho Monorepo
npm install

# Build shared types package
npm run build:types
```

---

### Bước 2: Khởi Chạy Hạ Tầng Dữ Liệu

Sử dụng Docker Compose để tạo PostgreSQL và Redis dự phòng cho scale-out:

```bash
# Khởi động PostgreSQL 16 và Redis ngầm
docker-compose up -d
```

*(Nếu bạn dùng PostgreSQL có sẵn trên máy, hãy cập nhật chuỗi kết nối `DATABASE_URL` trong file `.env`)*.

---

### Bước 3: Đồng Bộ Prisma Schema & Nạp Dữ Liệu Mẫu (Seed Data)

Nạp dữ liệu bao gồm: 32+ sản phẩm thể thao thực tế, các biến thể Size/Màu, tài khoản Admin/Customer mẫu, và các Coupon giảm giá:

```bash
# Tạo Prisma Client
npm run prisma:generate

# Phát triển cục bộ: tạo migration mới khi schema thay đổi
npm run prisma:migrate -- --name <ten-thay-doi>

# Triển khai môi trường dùng chung/production: chỉ áp dụng migration đã commit
npm run prisma:migrate:deploy

# Nạp dữ liệu seed chuẩn
npm run seed
```

## 🔒 Checklist triển khai production

1. Sao chép `.env.example` thành `.env` trong môi trường triển khai, thay toàn bộ JWT secrets bằng hai giá trị khác nhau, dài tối thiểu 32 ký tự.
2. Không dùng `prisma db push` ở production. Chạy `npm run prisma:migrate:deploy` trước khi API khởi động.
   Với database đã tồn tại trước baseline `20260822000000_baseline`, đối chiếu schema rồi đánh dấu migration bằng `npx prisma migrate resolve --applied 20260822000000_baseline --schema apps/api/prisma/schema.prisma` đúng một lần. Database mới chỉ cần `npm run prisma:migrate:deploy`.
3. Chỉ bật thanh toán online khi cả `PAYMENT_CHECKOUT_URL` và `PAYMENT_WEBHOOK_SECRET` đã được cấu hình. Webhook bắt buộc HMAC, kiểm tra transaction/order/amount và có idempotency event.
4. Đặt `CORS_ORIGIN`, `APP_URL`, `TRUST_PROXY`, `ENABLE_SWAGGER` cho domain thật. Swagger nên tắt ở internet-facing production trừ khi được bảo vệ thêm.
5. Khởi tạo monitoring bằng `GET /health/live` và `GET /health/ready`; readiness chỉ trả 200 khi PostgreSQL truy vấn được.
6. Build image bằng `apps/api/Dockerfile` và `apps/web/Dockerfile`; image API chạy code đã build và Prisma client đã generate.
7. Cache catalog hiện là process-local. Khi chạy nhiều API replica, nối Redis hoặc cache ở CDN/reverse proxy để đồng bộ khả năng vô hiệu hóa cache giữa các instance.

Newsletter hiện ghi nhận consent và hỗ trợ unsubscribe. Việc gửi chiến dịch/email xác nhận phải được nối với nhà cung cấp email đã được đội vận hành phê duyệt; ứng dụng không phát mã giảm giá hay giả lập giao dịch email.

## ✅ Pipeline chất lượng

GitHub Actions chạy Prisma validation, kiểm tra migrations, build shared types, unit test, lint và build cả API/Web cho mọi pull request vào `master`. Dependabot kiểm tra dependency hằng tuần.

---

### Bước 4: Khởi Chạy Ứng Dụng

Bạn có thể chạy đồng thời cả Backend và Frontend bằng 1 lệnh duy nhất:

```bash
# Chạy đồng thời cả NestJS API và Next.js Web Storefront
npm run dev
```

Hoặc mở 2 terminal riêng biệt:

```bash
# Terminal 1: Chạy Backend NestJS (Cổng 4000)
npm run dev:api

# Terminal 2: Chạy Frontend Next.js (Cổng 3000)
npm run dev:web
```

---

## 🌐 Đường Dẫn & Tài Khoản Trải Nghiệm (Access & Demo Accounts)

| Ứng Dụng | URL | Mô Tả |
| :--- | :--- | :--- |
| **Storefront Web** | [http://localhost:3000](http://localhost:3000) | Giao diện mua sắm khách hàng |
| **Admin Dashboard** | [http://localhost:3000/admin/dashboard](http://localhost:3000/admin/dashboard) | Bảng điều khiển quản trị viên |
| **REST API Base** | [http://localhost:4000/api/v1](http://localhost:4000/api/v1) | Backend REST API |
| **Swagger API Docs**| [http://localhost:4000/api/docs](http://localhost:4000/api/docs) | Tài liệu OpenAPI tương tác |

### 🔑 Tài Khoản Demo Sẵn Có (chỉ sau khi local seed):

1. **Quản Trị Viên (Admin Demo)**:
   - **Email**: `admin@apexcore.com`
   - **Mật khẩu**: Xem local seed, thay ngay sau khi khởi tạo môi trường.
   - *(Quyền hạn: Truy cập toàn bộ Admin Console, cập nhật trạng thái đơn, chỉnh kho, quản lý sản phẩm, voucher)*

2. **Khách Hàng (Customer Demo)**:
   - **Email**: `customer@apexcore.com`
   - **Mật khẩu**: Xem local seed, thay ngay sau khi khởi tạo môi trường.
   - *(Quyền hạn: Xem giỏ hàng, đặt hàng, quản lý sổ địa chỉ, lịch sử đơn hàng, viết review)*

### 🎟️ Mã Giảm Giá Đang Hoạt Động (Active Promo Codes):
- `WELCOME10` — Giảm **10%** tổng giá trị đơn hàng (Tối thiểu 500,000đ).
- `APEX20` — Giảm **20%** tổng giá trị đơn hàng (Tối đa giảm 300,000đ).
- `FREESHIP` — **Miễn phí vận chuyển** toàn quốc.
- `SUMMER50K` — Giảm trực tiếp **50,000đ** cho đơn từ 400,000đ.

---

## 🧪 Kiểm Thử & Kiểm Tra Mã Nguồn (Testing & Quality Control)

```bash
# Chạy Unit Tests cho Backend (State machine, Coupon validator)
npm run test --prefix apps/api

# Kiểm tra Build cho Backend
npm run build:api

# Kiểm tra Build cho Frontend
npm run build:web
```

---

## 📂 Cấu Trúc Thư Mục Dự Án (Directory Structure)

```
APEXCORE/
├── apps/
│   ├── api/                          # NestJS 10 REST API Application
│   │   ├── prisma/
│   │   │   ├── schema.prisma         # 22 Relational Database Models
│   │   │   └── seed.ts               # Production-grade Seed Script
│   │   └── src/
│   │       ├── auth/                 # JWT Auth, Refresh Tokens, Guards
│   │       ├── products/             # Product catalog, multi-filter query engine
│   │       ├── orders/               # Transactional Order Engine & State Machine
│   │       ├── carts/                # Cart & Variant validation
│   │       ├── coupons/              # Coupon engine & thresholds
│   │       ├── inventory/            # Stock transaction audits
│   │       ├── admin/                # Executive analytics & reports
│   │       └── ...
│   └── web/                          # Next.js 14+ App Router Web Storefront
│       └── src/
│           ├── app/
│           │   ├── (auth)/           # Login & Register with Demo Fast Fill
│           │   ├── (store)/          # Storefront: Home, Catalog, PDP, Cart, Checkout
│           │   ├── account/          # User Portal: Profile, Orders, Tracking, Addresses
│           │   └── admin/            # Admin Console: Dashboard, Products, Orders, Inventory
│           ├── components/
│           │   ├── layout/           # Sticky Header, MegaMenu, MobileNav, Footer
│           │   ├── cart/             # Slide-over Cart Drawer
│           │   └── ui/               # Button, Input, Badge, ProductCard, RatingStars
│           └── stores/               # Zustand state stores
├── packages/
│   └── types/                        # Shared TypeScript Domain Interfaces & Enums
├── docker-compose.yml                # PostgreSQL 16 & Redis Services
└── package.json                      # Workspace Root Configuration
```

---
© 2026 **APEXCORE Commerce Inc.** — Precision Sports Engineered.
