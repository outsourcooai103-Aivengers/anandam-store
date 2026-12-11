export interface SpecFieldSchema {
  key: string;
  label: string;
  placeholder?: string;
  type?: "text" | "boolean";
  defaultValue?: string | boolean;
  /** Whether to show this spec as the subtitle on product cards */
  showOnCard?: boolean;
}

export interface TrustBadgeConfig {
  title: string;
  subtitle: string;
  icon: "shield" | "sparkles" | "phone";
}

export interface StoreConfig {
  brand: {
    name: string;
    displayName: string;
    shortTagline: string;
    topNoticeBar: string;
    description: string;
    logoPath: string;
    brandLogoPath: string;
    iconPath: string;
    location: string;
    phone: string;
    email: string;
    gstNumber?: string;
    instagramHandle?: string;
    instagramUrl?: string;
    seoTitle: string;
    seoDescription: string;
  };
  whatsapp: {
    number: string;
    greeting: string;
    conciergeTitle: string;
    conciergeSubtitle: string;
  };
  currency: {
    code: string;
    locale: string;
  };
  catalog: {
    /** Singular noun for a product item, e.g. "Piece", "Product", "Device" */
    itemLabel: string;
    /** Plural noun for products, e.g. "Designs", "Products", "Devices" */
    itemsLabel: string;
    categories: string[];
    defaultSpecSummary: string;
    fallbackImageUrl: string;
    /** Price filter buckets shown on the catalog page */
    priceRanges: {
      id: string;
      label: string;
      min?: number;
      max?: number;
    }[];
    /** Variant/option selector (e.g. Sizes for apparel, Storage for mobiles) */
    variants: {
      enabled: boolean;
      label: string;
      options: string[];
      /** Categories where the variant selector should be hidden (e.g. "Saree" or "Accessories") */
      excludedCategories: string[];
    };
    /** Dynamic product specification fields rendered in Admin & Product Detail */
    specsSchema: SpecFieldSchema[];
  };
  trustBadges: TrustBadgeConfig[];
  storage: {
    localProductsKey: string;
    localInquiriesKey: string;
    adminAuthKey: string;
    /**
     * Supabase table & bucket names.
     * For a brand new store using `supabase-template-schema.sql`, set:
     *   supabaseProductsTable: "products"
     *   supabaseBucket: "product-images"
     */
    supabaseProductsTable: string;
    supabaseInquiriesTable: string;
    supabaseBucket: string;
  };
  routes: {
    /** Base path for product detail links, e.g. "/saree" or "/product" */
    productDetailBase: string;
  };
}

/**
 * ACTIVE STORE CONFIGURATION
 * Swap these values (or copy one of the presets in `src/config/presets.ts`)
 * to launch a new store for any niche (Textiles, Mobile Shop, Electronics, etc.).
 */
export const storeConfig: StoreConfig = {
  brand: {
    name: "Anandam",
    displayName: "आनंदम",
    shortTagline: "Suit • Saree • Lehenga • Indo-Western",
    topNoticeBar: "Authentic Sarees, Suits, Lehengas & Indo-Western • Direct Inquiries",
    description:
      "Where Affordability Meets Premiumness. Based in Raipur C.G India, Anandam is a trusted destination for curated suits, sarees, lehengas, and Indo-Western wear with boutique quality, transparent service, and reliable doorstep delivery.",
    logoPath: "/logo-v2.webp",
    brandLogoPath: "/brand-logo-v2.webp",
    iconPath: "/icon-v2.webp",
    location: "Pandri Textile Market, Gate No 1 (Second Left), Raipur C.G",
    phone: "9039035056",
    email: "sarees.anandam01@gmail.com",
    gstNumber: "22IGOPD3173H1ZE",
    instagramHandle: "@anandam_raipur",
    instagramUrl: "https://www.instagram.com/anandam_raipur/",
    seoTitle: "Anandam | Royal Sarees, Suits, Lehengas & Indo-Western",
    seoDescription:
      "Exquisite handwoven Sarees, bespoke designer Suits, royal bridal Lehengas, and contemporary Indo-Western ensembles. Timeless Indian heritage and royal craftsmanship.",
  },
  whatsapp: {
    number: process.env.NEXT_PUBLIC_SHOP_WHATSAPP_NUMBER || "919039035056",
    greeting: "Namaste Anandam Sarees",
    conciergeTitle: "Direct WhatsApp Concierge",
    conciergeSubtitle: "Immediate assistance, sizing & custom orders",
  },
  currency: {
    code: "INR",
    locale: "en-IN",
  },
  catalog: {
    itemLabel: "Piece",
    itemsLabel: "Collection",
    categories: ["Saree", "Suit", "Lehenga", "Indo-Western"],
    defaultSpecSummary: "Pure Handcrafted Ethnic Wear",
    fallbackImageUrl:
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80",
    priceRanges: [
      { id: "1000-5000", label: "₹1,000 – ₹5,000", min: 1000, max: 5000 },
      { id: "5000-10000", label: "₹5,000 – ₹10,000", min: 5000, max: 10000 },
      { id: "10000+", label: "₹10,000 & Above", min: 10000 },
    ],
    variants: {
      enabled: true,
      label: "Size",
      options: ["M", "L", "XL", "2XL", "3XL", "4XL", "5XL", "Free Size"],
      excludedCategories: ["Saree"],
    },
    specsSchema: [
      {
        key: "fabric",
        label: "Fabric",
        placeholder: "e.g. Pure Kanjivaram Silk",
        type: "text",
        showOnCard: true,
      },
      {
        key: "color",
        label: "Color",
        placeholder: "e.g. Royal Crimson & Gold",
        type: "text",
      },
      {
        key: "length",
        label: "Dimensions / Length",
        placeholder: "e.g. 5.5m Saree + 0.8m Blouse",
        type: "text",
        defaultValue: "Standard ethnic wear dimensions",
      },
      {
        key: "blouseIncluded",
        label: "Unstitched Blouse Piece Included",
        type: "boolean",
        defaultValue: true,
      },
    ],
  },
  trustBadges: [
    {
      title: "Certified Pure Handlooms",
      subtitle: "Silk Mark Certified authentic natural fabrics",
      icon: "shield",
    },
    {
      title: "Master Artisan Weaves",
      subtitle: "Handcrafted Sarees, Suits, Lehengas & Indo-Western",
      icon: "sparkles",
    },
    {
      title: "Direct WhatsApp Concierge",
      subtitle: "Immediate assistance, sizing & custom orders",
      icon: "phone",
    },
  ],
  storage: {
    localProductsKey: "anandam_sarees_store_v2",
    localInquiriesKey: "anandam_inquiries_store_v2",
    adminAuthKey: "anandam_admin_auth",
    supabaseProductsTable: "sarees",
    supabaseInquiriesTable: "inquiries",
    supabaseBucket: "saree-images",
  },
  routes: {
    productDetailBase: "/saree",
  },
};

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat(storeConfig.currency.locale, {
    style: "currency",
    currency: storeConfig.currency.code,
    maximumFractionDigits: 0,
  }).format(amount);
}

