# PixelMart Client — Next.js Digital Asset Marketplace

Frontend web application for **PixelMart**, a curated digital product marketplace where creators publish and sell UI kits, website templates, source code, illustrations, video packs, and e-books in **BDT (`৳`)**, and buyers discover, compare, pay via Stripe, and securely download assets.

- **Live Client URL:** https://pixelmart-client.vercel.app
- **Live Server API URL:** https://pixelmart-server.vercel.app
- **GitHub Repository:** https://github.com/shantokumarBD/pixelmart-client

---

## Purpose & Key Features

- **Public Storefront & Chalk & Volt v2 Home Motion (`/`):**
  - Hero search bar with live category matching and opposite-direction `VelocityMarquee` preview rails (`H1`).
  - Live discount & category ticker (`LiveTickerSection`) tuned for consistent smooth scrolling across mobile and desktop.
  - Pinned horizontal File Format Showcase across 9 asset formats (`.PSD`, `.AI`, `.SKETCH`, `.FIG`, `.HTML`, `.MP4`, `.ZIP`, `.EPUB`, `.PDF`) with live MongoDB counts and mobile scroll animation (`H2`).
  - Draggable featured card deck (`H4`), 3D perspective Creator Deals stage (`H10`), 3D tilt & frosted quick-action `ProductCard` grid (`H5`), ranked Trending Assets with floating cursor preview (`H6`), scroll-animated Spec Compare Matrix on both desktop and mobile (`H11`), Featured Creators strip (`H7`), velocity-reactive Changelog Fan (`H12`), Dual-Marquee Reviews + responsive `StickyStack` How-It-Works (`H8`/`H3`), `CRAFT / FASTER` AI Curtain Portal (`H13`), and interactive 90/10 Seller Earnings Calculator (`H9`).
  - Built on `motion/react` with full `useReducedMotion()` accessibility support.
- **Marketplace Catalog, Wishlist & 3-Product Compare:**
  - Server-backed filtering by keyword, category (`slug` or `_id`), price range (`BDT`), star rating, file format, sorting (`recent`, `popular`, `price-low`, `price-high`), and pagination (`/explore-products`).
  - Persistent Wishlist (`/dashboard/buyer/wishlist`) and Side-by-Side Compare up to 3 products (`/compare`).
- **Cart, Promo Coupons & Stripe Checkout:**
  - Persistent shopping cart drawer (`CartProvider`) with guest-to-login `?callbackUrl` / `?redirect` support.
  - Real-time server order preview, promo coupon validation, Stripe Checkout redirect (`/checkout`), polling verification (`/payment/success`), and printable payment receipt (`window.print()` + `@media print`).
- **Text-Only AI Shopping Assistant (`AiChatbotWidget`):**
  - Floating chatbot powered by Google Gemini + MongoDB live catalog with `sessionStorage` conversation and open-state persistence (stays open across AI-triggered product/page navigation with a header minimize toggle) plus a 3-step `localStorage` onboarding tour.
  - **Strict Guest vs Signed-In Access:** Guests can search products, inspect details, and navigate public or filter-targeted Explore pages; Cart, Wishlist, Side-by-Side Compare, Checkout, Orders, and Promo Coupons require signing in and display inline **`Sign in to Unlock`** prompts inside chat.
  - **Signed-In Buyer Intelligence:** Context-aware product page quick chips, mini-card `In Cart` & Wishlist (`♥`) toggles, live `promoCoupons` suggestions with one-click copy, product `version` badges, filter-aware `/explore-products` links, one-command `/compare?ids=...` launches, client/server 13–19 digit card blocking, and explicit **Confirm** before `/checkout`.
- **Responsive Role-Based Dashboards (`BUYER`, `SELLER`, `ADMIN`):**
  - **Buyer:** Overview, Purchases & signed downloads, Update Notifications, Wishlist, Verified Reviews, Profile.
  - **Seller:** Revenue analytics, Add Product (Cloudinary raw upload `<= 10 MB`), Manage/Edit/Release Update modals, Sales ledger, Earnings, Verified Badge request.
  - **Admin:** KPI & 6-month revenue charts, User role/block controls, Seller & Verification approval queues, Product moderation, Orders ledger, Promo Coupon manager, Payments audit, Review moderation.

---

## Frontend Architecture & Auth Flow

PixelMart runs **Better Auth** directly inside Next.js (`src/lib/auth/auth.ts`) backed by MongoDB Atlas, while calling the separate Express backend through `authFetch()` (`src/lib/auth/session.ts`):

```mermaid
flowchart TD
    R["Incoming Request (/dashboard/* or Server Action)"] --> S["getSessionWithRetry() via Better Auth"]
    S -->|"No Session"| L["Redirect -> /login?callbackUrl=..."]
    S -->|"status === BLOCKED"| U["Redirect -> /unauthorized (Account Blocked)"]
    S -->|"Role Mismatch"| U2["Redirect -> /unauthorized"]
    S -->|"Authorized"| T["Mint 10m HS256 JWT (sub, exp) via jose"]
    T --> F["authFetch() -> Express API (Authorization: Bearer JWT)"]
    F -->|"401 Unauthorized"| L
    F -->|"403 ACCOUNT_BLOCKED"| U
    F -->|"200 OK + Zod Validation"| UI["Render RSC / Return Typed ActionResult"]
```

### Route Map

| Access | Routes |
| :--- | :--- |
| **Public** | `/`, `/explore-products`, `/compare`, `/products/[slug]`, `/sellers/[id]`, `/become-seller`, `/about`, `/contact`, `/privacy`, `/terms` |
| **Guest Guarded** | `/login`, `/register` (authenticated active users automatically redirect to `?callbackUrl` or role dashboard) |
| **Authenticated (Any Role)** | `/profile`, `/dashboard` (auto-routes by role), `/unauthorized` |
| **Buyer Only** | `/checkout`, `/payment/success`, `/payment/failed`, `/payment/cancelled`, `/dashboard/buyer/*` (`BUYER` & `SELLER` can access `/purchases` for historical orders) |
| **Seller Only** | `/dashboard/seller`, `/dashboard/seller/products`, `/dashboard/seller/products/add`, `/dashboard/seller/sales`, `/dashboard/seller/earnings`, `/dashboard/seller/reviews`, `/dashboard/seller/profile` |
| **Admin Only** | `/dashboard/admin`, `/dashboard/admin/users`, `/dashboard/admin/sellers`, `/dashboard/admin/products`, `/dashboard/admin/orders`, `/dashboard/admin/payments`, `/dashboard/admin/reviews` |

---

## NPM Packages Used

### Production Dependencies (`package.json`)

| Package | Version | Purpose |
| :--- | :--- | :--- |
| `next` | `16.5.3` | Full-stack React framework (App Router, Server Actions, Turbopack, `next/image`) |
| `react` / `react-dom` | `19.3.1` | Core UI runtime and concurrent rendering |
| `better-auth` | `^1.7.31` | Email/password & Google OAuth authentication with MongoDB session storage |
| `mongodb` | `^7.10.1` | Native MongoDB driver used by Better Auth adapter |
| `jose` | `^6.3.1` | Signs short-lived `HS256` JWT tokens sent by `authFetch` to `pixelmart-server` |
| `motion` | `^15.0.3` | Scroll-driven, spring, and reduced-motion-safe animations (`motion/react`) |
| `@base-ui/react` | `^1.9.0` | Accessible unstyled UI primitives underlying Shadcn components |
| `shadcn` | `^4.24.1` | Component system (`Button`, `Card`, `Input`, `Label`) |
| `class-variance-authority` | `^0.7.1` | Typed component variant styling (`buttonVariants`) |
| `cn` | `^0.5.2` | Class name composition helper |
| `lucide-react` | `^1.94.0` | Crisp 2px-aligned stroke icons across storefront and dashboards |
| `tw-animate-css` | `^1.5.0` | CSS enter/exit animation utilities for Tailwind CSS v4 |
| `zod` | `^4.6.7` | Strict runtime schema validation for env vars, forms, actions, and API responses |

### Development Dependencies

- `tailwindcss` (`4.3.3`), `@tailwindcss/turbopack` (`4.3.3`), `typescript` (`^5`), `eslint` (`^10`), `eslint-config-next` (`16.5.3`), `@types/node` (`^20`), `@types/react` (`^19`), `@types/react-dom` (`^19`)

---

## Environment Variables (`.env.local`)

Create `pixelmart-client/.env.local` (never commit secrets to Git):

```env
# Public URLs
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000

# MongoDB (Better Auth User/Session Store)
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/
MONGODB_DB_NAME=pixelmart

# Auth & Cross-Service JWT Signing (32+ char random strings)
BETTER_AUTH_SECRET=<32+_character_secret>
BETTER_AUTH_URL=http://localhost:3000
JWT_SECRET=<same_32+_character_secret_as_server>

# Image Upload (Profile / Product Thumbnails)
IMGBB_API_KEY=<your_imgbb_api_key>

# Optional Google OAuth
GOOGLE_CLIENT_ID=<optional_google_client_id>
GOOGLE_CLIENT_SECRET=<optional_google_client_secret>
```

---

## Local Setup & Verification

```bash
# 1. Install dependencies
cd pixelmart-client
npm install

# 2. Configure .env.local using the variables above

# 3. Start development server
npm run dev

# 4. Run full static verification & production build check
npx next typegen && npm run type-check && npm run lint && npm run build
```