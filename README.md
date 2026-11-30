# ATELIER HOME — Editorial Luxury Furniture E-Commerce

Bilingual (**ES / EN**) accessible-luxury furniture e-commerce platform combining the editorial architectural aesthetic of *Restoration Hardware / West Elm* with the fast conversion and Quick View experience of *SHEIN*.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router) + TypeScript
- **Styling & Motion:** Tailwind CSS v4 + Framer Motion + Lucide React
- **State Management:** Zustand (persisted Cart, Wishlist, Catalog, Orders, Auth, Promotions & Locale)
- **Validation & UX:** Zod, Sonner (toasts), Canvas Confetti, HTML5 Canvas WebP Image Optimizer
- **Database Schema:** PostgreSQL / Supabase SQL + RLS ready (`supabase/schema.sql`)

---

## Architecture

```text
src/
├── app/
│   ├── page.tsx                 # Video Hero, Marquee, Promo Banners, Category Grid, Shop the Room
│   ├── product/[slug]/page.tsx  # Product Detail, Zoom Gallery, Shipping Estimator, Reviews
│   ├── checkout/page.tsx        # Luxury 3D Card Payment Gateway, Strict Zod, Folio Generator
│   ├── account/page.tsx         # Orders Tracking Bar, Profile, Addresses CRUD, Wishlist
│   └── admin/page.tsx           # Protected Admin Studio (Overview, Products, Categories, Promotions, Orders, Users)
├── components/
│   ├── ui/                      # Design System (Button, Badge, Input, Skeleton)
│   ├── store/                   # Navbar, AnnouncementBar, CartDrawer, AuthModal, QuickViewModal, ShopTheRoom, Footer
│   └── admin/                   # AdminOverview, AdminProducts (WebP + Color-to-Photo), AdminCategories, AdminPromotions, AdminOrders, AdminUsers
├── data/                        # 24-piece bilingual seed catalog, categories, Shop the Room hotspots
├── i18n/                        # Complete ES / EN dictionary & useTranslation hook
├── lib/                         # Utilities & Canvas WebP image compression + dominant color detector
├── store/                       # Zustand stores
└── types/                       # Strict TypeScript domain interfaces
```

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Run development server
npm run dev

# 3. Run lint & production build
npm run lint
npm run build
```

Open **http://localhost:3000** in your browser.

---

## Demo Credentials (Zero-Email Instant Auth)

Authentication uses **Email + Password only** with immediate sign-in (no email verification or SMTP required).

| Role | Email | Password |
| :--- | :--- | :--- |
| **ADMIN** (`/admin`) | `admin@atelierhome.com` | `Admin1234!` |
| **CUSTOMER** (`/account`) | `cliente@atelierhome.com` | `Cliente1234!` |

### Active Promo Codes
- `HOGAR10` — 10% off storewide
- `ATELIER15` — 15% off Autumn/Winter collection
*(Additional codes, announcement bars, and campaign banners can be created live in **Admin Studio → Promociones**).*

---

## Deployment Guide (Vercel + Supabase)

1. **Supabase Setup (Optional — runs offline-first with `localStorage` by default):**
   - Create a new Supabase project and execute [`supabase/schema.sql`](supabase/schema.sql) followed by [`supabase/seed.sql`](supabase/seed.sql) in the SQL Editor.
   - In **Authentication → Providers → Email**, disable *"Confirm email"* to preserve instant zero-email sign-in.
2. **Environment Variables on Vercel (copy from `.env.example`):**
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   NEXT_PUBLIC_SITE_URL=https://your-domain.vercel.app
   ```
3. **Run Tests & Deploy:**
   ```bash
   npm test
   npm run lint
   npm run build
   ```
   Connect the GitHub repository to Vercel (`main` branch) for automatic production deployments.
