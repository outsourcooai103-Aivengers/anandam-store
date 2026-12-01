Build a production-ready, config-driven WhatsApp-catalog e-commerce web application template using **React + Vite + TypeScript + Tailwind CSS v4**, engineered for **free static deployment on Cloudflare Pages**.

Do NOT use Next.js or any SSR/server-side features. Everything must run as a fast client-side SPA with Supabase as the optional backend (and automatic `localStorage` fallback when offline or unconfigured).

---

### 1. Tech Stack & Cloudflare Pages Setup
- **Framework:** React 19 + Vite + TypeScript (`npm create vite@latest`)
- **Routing:** `react-router-dom` (`BrowserRouter`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) with CSS theme variables in `src/index.css`
- **Icons:** `lucide-react`
- **Backend / Storage:** `@supabase/supabase-js`
- **Environment Variables (Vite `VITE_` prefix):**
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
  - `VITE_SHOP_WHATSAPP_NUMBER` (digits only with country code, e.g. `919000000000`)
  - `VITE_GOOGLE_SHEETS_WEBHOOK_URL` (optional)
- **Cloudflare Pages SPA Routing:**
  - Create `public/_redirects` containing `/* /index.html 200` so direct visits or page refreshes on `/product/:slug`, `/admin`, `/admin/login`, `/privacy-policy`, and `/thank-you` never 404 on Cloudflare Pages.
  - Use standard `<img>` tags with `loading="lazy"` and error fallback handling (no `next/image`).

---

### 2. Config-Driven Multi-Niche Template Architecture
The entire store must be customizable from a single file (`src/config/store.config.ts`) so the repo can be cloned for any niche (e.g., Saree/Textile boutique, Mobile & Electronics shop, Footwear, Jewelry) without editing components:

1. **`src/config/store.config.ts`** exporting `storeConfig` and `formatCurrency(amount)`:
   - `brand`: `name`, `displayName`, `shortTagline`, `topNoticeBar`, `description`, `logoPath`, `brandLogoPath`, `location`, `phone`, `email`, `gstNumber`, `instagramHandle`, `instagramUrl`, `seoTitle`, `seoDescription`
   - `whatsapp`: `number` (from `import.meta.env.VITE_SHOP_WHATSAPP_NUMBER`), `greeting`, `conciergeTitle`, `conciergeSubtitle`
   - `currency`: `{ code: "INR", locale: "en-IN" }`
   - `catalog`:
     - `itemLabel` (e.g. `"Piece"` / `"Device"`), `itemsLabel` (e.g. `"Collection"` / `"Catalog"`)
     - `categories`: `string[]`
     - `defaultSpecSummary`: `string`
     - `fallbackImageUrl`: `string`
     - `priceRanges`: `{ id: string; label: string; min?: number; max?: number }[]`
     - `variants`: `{ enabled: boolean; label: string; options: string[]; excludedCategories: string[] }` (e.g. Sizes for apparel, Storage like `128GB/256GB/512GB` for mobiles)
     - `specsSchema`: `{ key: string; label: string; placeholder?: string; type?: "text" | "boolean"; defaultValue?: string | boolean; showOnCard?: boolean }[]`
   - `trustBadges`: 3 items `{ title, subtitle, icon: "shield" | "sparkles" | "phone" }`
   - `storage`: `localProductsKey`, `localInquiriesKey`, `adminAuthKey`, `supabaseProductsTable` (`"products"`), `supabaseInquiriesTable` (`"inquiries"`), `supabaseBucket` (`"product-images"`)
2. **`src/config/presets.ts`**:
   - Include ready-to-copy example presets for:
     - **Textile / Saree Store** (Fabric, Color, Dimensions, Blouse Included; Size variants)
     - **Mobile & Electronics Shop** (Brand, RAM, Processor, Battery, Color, Official Warranty boolean; Storage variants `64GB`–`1TB`)
3. **Theme Variables in `src/index.css`**:
   - Define `--color-primary`, `--color-primary-dark`, `--color-accent`, `--color-accent-light`, `--color-surface`, `--color-surface-warm`, `--color-text`, `--color-text-muted`, `--color-border` so swapping the brand palette takes 30 seconds.
   - Update `document.title` dynamically from `storeConfig.brand.seoTitle` on app mount.

---

### 3. Data Model & Resilient Service Layer
1. **`src/types/product.ts`**:
   - `Product`: `id`, `name`, `slug`, `price`, `originalPrice?`, `type`, `imageUrl`, `secondaryImageUrl?`, `secondaryImages?` (up to 7 additional = 8 total), `description`, `specs: Record<string, string | boolean | undefined>`, `variants?: string[]`, `featured?`, `createdAt`, `updatedAt?`
   - `Inquiry`: `id`, `productId`, `productName`, `productPrice`, `quantity`, `customerName`, `customerPhone`, `customerAddress?`, `customerPincode?`, `customerCity?`, `customerState?`, `selectedVariant?`, `notes?`, `status: "new" | "contacted" | "completed" | "cancelled"`, `createdAt`
2. **`src/lib/supabase.ts`**:
   - Initialize Supabase client from `import.meta.env.VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, normalize trailing slashes / `/rest/v1`, and export `isSupabaseConfigured`.
3. **`src/lib/image-compressor.ts`**:
   - In-browser HTML5 Canvas compressor that scales images down (max `1400x1800`, 82% quality) and converts to `.webp` `File` + `dataUrl` preview, returning compression stats (`compressionRatio`, `compressedSize`).
4. **`src/lib/product-service.ts`**:
   - `fetchAllProducts()`, `fetchProductById(idOrSlug)`, `createProduct()`, `updateProduct()`, `deleteProduct()`, `uploadProductImage(file)`, `deleteStorageImages(urls)`
   - `submitInquiry()`, `fetchInquiries()`, `updateInquiryStatus()`
   - **Dual-mode persistence:** Use Supabase when configured, with transparent `localStorage` fallback (including `QuotaExceededError` handling that strips large `data:` URLs if storage is full).
   - **Schema resilience:** Store `specs` as JSONB and `variants` as `TEXT[]`, and also embed/parse fallback metadata comments in `description` if columns are missing.
   - **Storage cleanup:** On product update or delete, extract storage paths and remove orphaned images from the Supabase bucket.

---

### 4. Pages & UI Components
1. **Shared Layout Components:**
   - `Header`: Top notice bar (`storeConfig.brand.topNoticeBar`), centered clickable brand logo.
   - `Footer`: 3-column trust badge ribbon (`storeConfig.trustBadges`), brand description + Instagram link, clickable category links (`/?type=...`), contact details (phone, WhatsApp link, location, email, optional GST), and privacy policy link.
   - `ImageWithFallback`: Renders product `<img>` and automatically swaps to `storeConfig.catalog.fallbackImageUrl` on load error.
2. **Storefront Catalog (`/`):**
   - Hero banner with `storeConfig.brand.description`, trust pills, and total product count.
   - Category filter pills (`All` + `storeConfig.catalog.categories`, reading `?type=` URL query param).
   - Search bar (matches product `name`, `type`, and any string value in `product.specs`).
   - Price range filter (`storeConfig.catalog.priceRanges`) and sort dropdown (`featured`, `price-asc`, `price-desc`, `newest`).
   - Responsive grid of `ProductCard`s with 12-item pagination + "Load More" button.
   - `ProductCard`: Aspect `3/4` image, Featured badge, category pill, title, formatted price + original price + `% off` badge, primary spec subtitle (`showOnCard` from `specsSchema`), quantity stepper (`1`–`10`), "Query" button (opens `InquiryModal`), and "Details" link (`/product/:slug`).
3. **Product Detail Page (`/product/:id`, plus `/saree/:id` alias):**
   - Lookup by UUID or slug.
   - Multi-image gallery (1 primary + up to 7 secondary thumbnails).
   - Copy-link Share button with visual confirmation.
   - Variant pills (`storeConfig.catalog.variants`) when enabled and category is not excluded.
   - Dynamic 2-column specifications grid generated from `storeConfig.catalog.specsSchema`.
   - Quantity selector + live total estimate + "Order / Inquire on WhatsApp" button.
   - Related products grid (up to 3 items in the same category).
4. **WhatsApp Inquiry Modal (`InquiryModal`):**
   - Product summary + quantity + total price.
   - Customer form with inline validation: Name (letters only), 10-digit Phone, Delivery Address, 6-digit PIN code, Indian State & City dropdowns (with "Enter City Manually" fallback), required Variant selector (if `variants.enabled` and product has variants), and optional Notes.
   - On submit: logs inquiry via `submitInquiry()`, optionally fires `VITE_GOOGLE_SHEETS_WEBHOOK_URL` via `fetch` (`keepalive: true`), opens `https://wa.me/${storeConfig.whatsapp.number}?text=...` with a clean formatted message, and navigates to `/thank-you`.
5. **Admin Portal (`/admin/login` & `/admin`):**
   - Supabase Auth (`signInWithPassword` + session guard) with `localStorage` auth key from `storeConfig.storage.adminAuthKey`.
   - Dashboard stats (Total Products, Featured Count), search & category filter, product table with Edit/Delete/View actions.
   - Add/Edit Product Modal:
     - **Deferred multi-photo upload** (up to 8 photos staged locally with previews; only compressed & uploaded to Supabase Storage on final submit).
     - **250-word description validator** with live word counter.
     - **Dynamic variant chips** (`Select All` / `Clear`) and **dynamic `specsSchema` text inputs & boolean checkboxes**.
6. **Legal & Confirmation Pages:**
   - `/thank-you`: Order inquiry confirmation with link back to catalog.
   - `/privacy-policy` (and `/dpdp-privacy-policy` alias): Clean DPDP privacy notice reading store name/email/location from `storeConfig.brand`.

---

### 5. Database & Documentation Deliverables
- **`supabase-template-schema.sql`**: Complete SQL script creating `public.products` (`specs JSONB`, `variants TEXT[]`), `public.inquiries`, indexes, RLS policies, and the public `product-images` storage bucket with read/insert/delete policies.
- **`TEMPLATE_GUIDE.md`**: Step-by-step instructions covering:
  1. Customizing `src/config/store.config.ts` and `src/index.css`
  2. Running `supabase-template-schema.sql`
  3. Deploying to **Cloudflare Pages** for free (Build command: `npm run build`, Output directory: `dist`, Environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_SHOP_WHATSAPP_NUMBER`).

After generating all files, run `npx tsc --noEmit` and `npm run build` to verify zero TypeScript or Vite build errors.