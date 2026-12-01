# E-Store Reusable Template Guide

This project is structured as a **config-driven WhatsApp catalog storefront** (Next.js + Supabase).  
You can reuse it for any retail niche (Sarees/Textiles, Mobile & Electronics Shop, Footwear, Jewelry, Furniture, etc.) without rewriting components or database logic.

---

## Launching a New Store in 4 Steps

### 1. Edit `src/config/store.config.ts`
Update the `storeConfig` object for your new store:
- **`brand`**: `name`, `displayName`, `shortTagline`, `topNoticeBar`, `description`, `location`, `phone`, `email`, `gstNumber`, `instagramUrl`, `seoTitle`, `seoDescription`
- **`whatsapp`**: `number` (digits only with country code, e.g. `"919000000000"`), `greeting`
- **`catalog`**:
  - `categories`: e.g. `["Smartphones", "Tablets", "Accessories"]`
  - `priceRanges`: filter buckets on the catalog page
  - `variants`: e.g. `{ enabled: true, label: "Storage", options: ["128GB", "256GB", "512GB"], excludedCategories: ["Accessories"] }`
  - `specsSchema`: defines the product specification fields rendered automatically in **Admin Add/Edit** and **Product Detail** pages. (See `src/config/presets.ts` for a ready-to-copy Mobile Shop preset.)
- **`storage`**:
  For a brand-new Supabase project, set:
  ```ts
  supabaseProductsTable: "products",
  supabaseInquiriesTable: "inquiries",
  supabaseBucket: "product-images",
  ```
- **`routes.productDetailBase`**: set to `"/product"` (or keep `"/saree"` for existing saree links; both routes are supported).

### 2. Swap Brand Assets & Colors
- Replace `public/logo.png`, `public/brand-logo.png`, `public/icon.png` (and `src/app/icon.png`).
- Update the CSS theme variables in `src/app/globals.css` (`--maroon-primary`, `--gold-primary`, `--silk-ivory`, etc.) to match your new brand palette.

### 3. Set Up Supabase (New Store)
1. Create a new Supabase project.
2. Run **`supabase-template-schema.sql`** in the Supabase SQL Editor (creates `public.products` with `specs JSONB`, `public.inquiries`, RLS policies, and the `product-images` bucket).
3. Add an admin user in **Authentication → Users**.

### 4. Configure Environment Variables
Set in `.env.local` (and in Netlify/Vercel dashboard):
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_SHOP_WHATSAPP_NUMBER=919000000000
```

