import { ROUTES, type UserRole } from "@/constants/domain";

export type DashboardNavIcon =
  | "dashboard"
  | "purchases"
  | "wishlist"
  | "reviews"
  | "profile"
  | "products"
  | "addProduct"
  | "sales"
  | "earnings"
  | "users"
  | "sellerApps"
  | "orders"
  | "payments";

export interface DashboardNavItem {
  href: string;
  label: string;
  icon: DashboardNavIcon;
}

export interface DashboardNavGroups {
  roleLabel: string;
  roleBadgeClass: string;
  workspace: DashboardNavItem[];
  account: DashboardNavItem[];
}

const BUYER_NAV: DashboardNavGroups = {
  roleLabel: "Buyer",
  roleBadgeClass: "bg-sky text-midnight",
  workspace: [
    { href: ROUTES.buyerDashboard, label: "Overview", icon: "dashboard" },
    { href: ROUTES.buyerPurchases, label: "My Purchases", icon: "purchases" },
    { href: ROUTES.buyerWishlist, label: "Wishlist", icon: "wishlist" },
    { href: ROUTES.buyerReviews, label: "My Reviews", icon: "reviews" },
  ],
  account: [{ href: ROUTES.buyerProfile, label: "Profile", icon: "profile" }],
};

const SELLER_NAV: DashboardNavGroups = {
  roleLabel: "Seller",
  roleBadgeClass: "bg-mint text-midnight",
  workspace: [
    { href: ROUTES.sellerDashboard, label: "Overview", icon: "dashboard" },
    { href: ROUTES.sellerProducts, label: "My Products", icon: "products" },
    { href: ROUTES.sellerAddProduct, label: "Add Product", icon: "addProduct" },
    { href: ROUTES.sellerSales, label: "Sales", icon: "sales" },
    { href: ROUTES.sellerEarnings, label: "Earnings", icon: "earnings" },
    { href: ROUTES.sellerReviews, label: "Reviews", icon: "reviews" },
  ],
  account: [
    { href: ROUTES.sellerProfileEdit, label: "Profile", icon: "profile" },
  ],
};

const ADMIN_NAV: DashboardNavGroups = {
  roleLabel: "Admin",
  roleBadgeClass: "bg-lilac text-midnight",
  workspace: [
    { href: ROUTES.adminDashboard, label: "Overview", icon: "dashboard" },
    { href: ROUTES.adminUsers, label: "Users", icon: "users" },
    { href: ROUTES.adminSellers, label: "Seller Applications", icon: "sellerApps" },
    { href: ROUTES.adminProducts, label: "Products", icon: "products" },
    { href: ROUTES.adminOrders, label: "Orders", icon: "orders" },
    { href: ROUTES.adminPayments, label: "Payments", icon: "payments" },
    { href: ROUTES.adminReviews, label: "Reviews", icon: "reviews" },
  ],
  account: [{ href: ROUTES.profile, label: "Profile", icon: "profile" }],
};

export function getDashboardNavGroups(role: UserRole): DashboardNavGroups {
  if (role === "ADMIN") return ADMIN_NAV;
  if (role === "SELLER") return SELLER_NAV;
  return BUYER_NAV;
}

export function getDashboardPageTitle(pathname: string, role: UserRole): string {
  const groups = getDashboardNavGroups(role);
  const allItems = [...groups.workspace, ...groups.account];

  const exactMatch = allItems.find((item) => item.href === pathname);
  if (exactMatch) return exactMatch.label;

  const prefixMatch = allItems.find(
    (item) =>
      item.href !== ROUTES.buyerDashboard &&
      item.href !== ROUTES.sellerDashboard &&
      item.href !== ROUTES.adminDashboard &&
      pathname.startsWith(item.href)
  );
  if (prefixMatch) return prefixMatch.label;

  return "Overview";
}