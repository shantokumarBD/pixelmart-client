export const USER_ROLES = ["ADMIN", "SELLER", "BUYER"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const USER_STATUSES = ["ACTIVE", "BLOCKED"] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export const SELLER_APPLICATION_STATUSES = [
  "NONE",
  "PENDING",
  "APPROVED",
  "REJECTED",
] as const;
export type SellerApplicationStatus =
  (typeof SELLER_APPLICATION_STATUSES)[number];

export const PRODUCT_STATUSES = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "ARCHIVED",
] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const ORDER_STATUSES = [
  "PENDING",
  "COMPLETED",
  "FAILED",
  "CANCELLED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = [
  "PENDING",
  "PAID",
  "FAILED",
  "CANCELLED",
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const DIGITAL_FILE_TYPES = [
  "ZIP",
  "PDF",
  "FIG",
  "PSD",
  "AI",
  "SKETCH",
  "HTML",
  "MP4",
  "EPUB",
] as const;
export type DigitalFileType = (typeof DIGITAL_FILE_TYPES)[number];

export const MIN_PRODUCT_PRICE_PAISA = 10000; // 100 BDT
export const MAX_PRODUCT_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_IMAGE_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export const ROUTES = {
  home: "/",
  explore: "/explore-products",
  compare: "/compare",
  productDetails: (slug: string) => `/products/${slug}`,
  sellerProfile: (id: string) => `/sellers/${id}`,
  becomeSeller: "/become-seller",
  about: "/about",
  contact: "/contact",
  privacy: "/privacy",
  terms: "/terms",
  login: "/login",
  register: "/register",
  profile: "/profile",
  checkout: "/checkout",
  paymentSuccess: "/payment/success",
  paymentFailed: "/payment/failed",
  paymentCancelled: "/payment/cancelled",
  unauthorized: "/unauthorized",
  dashboard: "/dashboard",
  buyerDashboard: "/dashboard/buyer",
  buyerPurchases: "/dashboard/buyer/purchases",
  buyerWishlist: "/dashboard/buyer/wishlist",
  buyerReviews: "/dashboard/buyer/reviews",
  buyerProfile: "/dashboard/buyer/profile",
  sellerDashboard: "/dashboard/seller",
  sellerProducts: "/dashboard/seller/products",
  sellerAddProduct: "/dashboard/seller/products/add",
  sellerSales: "/dashboard/seller/sales",
  sellerEarnings: "/dashboard/seller/earnings",
  sellerReviews: "/dashboard/seller/reviews",
  sellerProfileEdit: "/dashboard/seller/profile",
  adminDashboard: "/dashboard/admin",
  adminUsers: "/dashboard/admin/users",
  adminSellers: "/dashboard/admin/sellers",
  adminProducts: "/dashboard/admin/products",
  adminOrders: "/dashboard/admin/orders",
  adminPayments: "/dashboard/admin/payments",
  adminReviews: "/dashboard/admin/reviews",
} as const;