import { z } from "zod";
import {
  DIGITAL_FILE_TYPES,
  ORDER_STATUSES,
  PAYMENT_STATUSES,
} from "@/constants/domain";

export const paginationMetaSchema = z.object({
  page: z.number().int().min(1),
  limit: z.number().int().min(1),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().min(1),
});

export const buyerDashboardOrderItemSchema = z.object({
  productId: z.string().min(1),
  titleSnapshot: z.string().min(1),
  thumbnailSnapshot: z.string().url(),
  fileTypeSnapshot: z.enum(DIGITAL_FILE_TYPES),
  unitPrice: z.number().int().nonnegative(),
});

export const buyerDashboardRecentOrderSchema = z.object({
  _id: z.string().min(1),
  orderCode: z.string().min(1),
  subtotal: z.number().int().nonnegative(),
  discountAmount: z.number().int().nonnegative(),
  finalAmount: z.number().int().nonnegative(),
  currency: z.string().min(1),
  paymentStatus: z.enum(PAYMENT_STATUSES),
  orderStatus: z.enum(ORDER_STATUSES),
  paidAt: z.string().nullable(),
  createdAt: z.string().min(1),
  items: z.array(buyerDashboardOrderItemSchema),
});

export const buyerDashboardSchema = z.object({
  stats: z.object({
    totalPurchases: z.number().int().nonnegative(),
    totalSpent: z.number().int().nonnegative(),
    downloadableCount: z.number().int().nonnegative(),
    totalReviews: z.number().int().nonnegative(),
  }),
  recentOrders: z.array(buyerDashboardRecentOrderSchema),
});

export const sellerMonthlyPointSchema = z.object({
  month: z.string().min(1),
  sales: z.number().int().nonnegative(),
  grossRevenue: z.number().int().nonnegative(),
  netEarnings: z.number().int().nonnegative(),
});

export const sellerBestSellerSchema = z.object({
  productId: z.string().min(1),
  title: z.string().min(1),
  thumbnailUrl: z.string().url(),
  sales: z.number().int().nonnegative(),
  netEarnings: z.number().int().nonnegative(),
});

export const sellerRecentSaleSchema = z.object({
  orderId: z.string().min(1),
  orderCode: z.string().min(1),
  paidAt: z.string().nullable(),
  productId: z.string().min(1),
  title: z.string().min(1),
  unitPrice: z.number().int().nonnegative(),
  commissionAmount: z.number().int().nonnegative(),
  sellerNetAmount: z.number().int().nonnegative(),
});

export const sellerDashboardSchema = z.object({
  stats: z.object({
    totalProducts: z.number().int().nonnegative(),
    approvedProducts: z.number().int().nonnegative(),
    pendingProducts: z.number().int().nonnegative(),
    rejectedProducts: z.number().int().nonnegative(),
    totalSales: z.number().int().nonnegative(),
    grossRevenue: z.number().int().nonnegative(),
    platformFee: z.number().int().nonnegative(),
    netEarnings: z.number().int().nonnegative(),
    averageRating: z.number().nonnegative(),
    reviewCount: z.number().int().nonnegative(),
  }),
  monthlyChart: z.array(sellerMonthlyPointSchema),
  bestSellers: z.array(sellerBestSellerSchema),
  recentSales: z.array(sellerRecentSaleSchema),
});

export const adminMonthlyRevenuePointSchema = z.object({
  month: z.string().min(1),
  revenue: z.number().int().nonnegative(),
  commission: z.number().int().nonnegative(),
  orders: z.number().int().nonnegative(),
});

export const adminMonthlyUserPointSchema = z.object({
  month: z.string().min(1),
  users: z.number().int().nonnegative(),
});

export const categoryBreakdownItemSchema = z.object({
  categoryName: z.string().min(1),
  count: z.number().int().nonnegative(),
});

export const adminDashboardSchema = z.object({
  stats: z.object({
    totalUsers: z.number().int().nonnegative(),
    buyersCount: z.number().int().nonnegative(),
    sellersCount: z.number().int().nonnegative(),
    adminsCount: z.number().int().nonnegative(),
    blockedUsers: z.number().int().nonnegative(),
    pendingSellerApplications: z.number().int().nonnegative(),
    totalProducts: z.number().int().nonnegative(),
    approvedProducts: z.number().int().nonnegative(),
    pendingProducts: z.number().int().nonnegative(),
    totalOrders: z.number().int().nonnegative(),
    paidOrders: z.number().int().nonnegative(),
    totalRevenue: z.number().int().nonnegative(),
    platformCommission: z.number().int().nonnegative(),
    sellerPayouts: z.number().int().nonnegative(),
  }),
  monthlyRevenueChart: z.array(adminMonthlyRevenuePointSchema),
  monthlyUsersChart: z.array(adminMonthlyUserPointSchema),
  categoryBreakdown: z.array(categoryBreakdownItemSchema),
});

export const sellerSaleItemSchema = z.object({
  orderId: z.string().min(1),
  orderCode: z.string().min(1),
  buyerEmail: z.string().min(1),
  paidAt: z.string().nullable(),
  productId: z.string().min(1),
  titleSnapshot: z.string().min(1),
  thumbnailSnapshot: z.string().url(),
  fileTypeSnapshot: z.enum(DIGITAL_FILE_TYPES),
  quantity: z.number().int().positive().default(1),
  unitPrice: z.number().int().nonnegative(),
  commissionAmount: z.number().int().nonnegative(),
  sellerNetAmount: z.number().int().nonnegative(),
});

export const adminOrderItemSchema = z.object({
  productId: z.string().min(1),
  sellerId: z.string().min(1),
  titleSnapshot: z.string().min(1),
  thumbnailSnapshot: z.string().url(),
  fileTypeSnapshot: z.enum(DIGITAL_FILE_TYPES),
  unitPrice: z.number().int().nonnegative(),
  commissionAmount: z.number().int().nonnegative(),
  sellerNetAmount: z.number().int().nonnegative(),
});

export const adminOrderSchema = z.object({
  _id: z.string().min(1),
  orderCode: z.string().min(1),
  buyerId: z.string().min(1),
  buyerEmail: z.string().min(1),
  subtotal: z.number().int().nonnegative(),
  discountAmount: z.number().int().nonnegative(),
  finalAmount: z.number().int().nonnegative(),
  currency: z.string().min(1),
  paymentStatus: z.enum(PAYMENT_STATUSES),
  orderStatus: z.enum(ORDER_STATUSES),
  paidAt: z.string().nullable(),
  createdAt: z.string().min(1),
  items: z.array(adminOrderItemSchema),
});

export const publicCreatorSchema = z.object({
  _id: z.string().min(1),
  name: z.string().min(1),
  storeName: z.string().min(1),
  image: z.string().nullable(),
  bio: z.string().nullable(),
  isVerified: z.boolean().default(false),
  approvedProducts: z.number().int().nonnegative(),
  totalSales: z.number().int().nonnegative(),
  averageRating: z.number().nonnegative(),
  joinedAt: z.string().min(1),
});

export const publicSellerProductSchema = z.object({
  _id: z.string().min(1),
  sellerId: z.string().min(1),
  sellerName: z.string().min(1),
  categoryId: z.string().min(1),
  categoryName: z.string().min(1),
  title: z.string().min(1),
  slug: z.string().min(1),
  shortDescription: z.string().min(1),
  thumbnailUrl: z.string().url(),
  fileType: z.enum(DIGITAL_FILE_TYPES),
  price: z.number().int().nonnegative(),
  discountPrice: z.number().int().nonnegative().nullable(),
  totalSales: z.number().int().nonnegative(),
  averageRating: z.number().nonnegative(),
  reviewCount: z.number().int().nonnegative(),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const publicSellerProfileResponseSchema = z.object({
  seller: z.object({
    _id: z.string().min(1),
    name: z.string().min(1),
    storeName: z.string().min(1),
    storeDescription: z.string().nullable(),
    portfolioUrl: z.string().nullable(),
    image: z.string().nullable(),
    bio: z.string().nullable(),
    isVerified: z.boolean().default(false),
    joinedAt: z.string().min(1),
    approvedProductsCount: z.number().int().nonnegative(),
    totalSales: z.number().int().nonnegative(),
    averageRating: z.number().nonnegative(),
  }),
  products: z.array(publicSellerProductSchema),
});

export const stripeDetailsSchema = z.object({
  eventId: z.string().nullable(),
  paymentMethodType: z.string().nullable(),
  cardBrand: z.string().nullable(),
  cardLast4: z.string().nullable(),
  receiptUrl: z.string().nullable(),
});

export const populatedOrderRefSchema = z.object({
  _id: z.string().min(1),
  orderCode: z.string().min(1),
  buyerEmail: z.string().min(1),
  paymentStatus: z.enum(PAYMENT_STATUSES),
  orderStatus: z.enum(ORDER_STATUSES),
});

export const adminPaymentSchema = z.object({
  _id: z.string().min(1),
  orderId: z.union([populatedOrderRefSchema, z.string()]).nullable(),
  buyerId: z.string().min(1),
  gateway: z.string().min(1),
  stripeSessionId: z.string().min(1),
  paymentIntentId: z.string().nullable().optional(),
  amount: z.number().int().nonnegative(),
  currency: z.string().min(1),
  status: z.enum(PAYMENT_STATUSES),
  validatedAt: z.string().nullable(),
  stripeDetails: stripeDetailsSchema.nullable(),
  createdAt: z.string().min(1),
});

export type AdminPayment = z.infer<typeof adminPaymentSchema>;
export type PaginationMeta = z.infer<typeof paginationMetaSchema>;
export type BuyerDashboardOrder = z.infer<
  typeof buyerDashboardRecentOrderSchema
>;
export type BuyerDashboardData = z.infer<typeof buyerDashboardSchema>;
export type SellerDashboardData = z.infer<typeof sellerDashboardSchema>;
export type AdminDashboardData = z.infer<typeof adminDashboardSchema>;
export type SellerSaleItem = z.infer<typeof sellerSaleItemSchema>;
export type AdminOrder = z.infer<typeof adminOrderSchema>;
export type PublicCreator = z.infer<typeof publicCreatorSchema>;
export type PublicSellerProfileData = z.infer<
  typeof publicSellerProfileResponseSchema
>;