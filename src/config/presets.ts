import type { StoreConfig } from "./store.config";

/**
 * Example preset for a Mobile & Electronics Store.
 * Copy fields from here into `src/config/store.config.ts` to spin up a mobile shop.
 */
export const MOBILE_SHOP_PRESET: Partial<StoreConfig> = {
  brand: {
    name: "TechVault Mobiles",
    displayName: "TechVault",
    shortTagline: "Smartphones • Tablets • Audio • Accessories",
    topNoticeBar: "100% Genuine Sealed Units • Official Brand Warranty • Instant WhatsApp Deals",
    description:
      "Authorized multi-brand smartphone and gadget showroom offering flagship devices, verified open-box deals, and same-day local delivery.",
    logoPath: "/logo.png",
    brandLogoPath: "/brand-logo.png",
    iconPath: "/icon.png",
    location: "MG Road Electronics Hub, Shop 12",
    phone: "9000000000",
    email: "sales@techvault.example.com",
    seoTitle: "TechVault | Flagship Smartphones, Tablets & Accessories",
    seoDescription:
      "Shop the latest smartphones, tablets, and accessories with official warranty and direct WhatsApp ordering.",
  },
  whatsapp: {
    number: process.env.NEXT_PUBLIC_SHOP_WHATSAPP_NUMBER || "919000000000",
    greeting: "Hello TechVault Mobiles",
    conciergeTitle: "Direct WhatsApp Sales Desk",
    conciergeSubtitle: "Instant stock check, exchange quotes & EMI options",
  },
  catalog: {
    itemLabel: "Device",
    itemsLabel: "Catalog",
    categories: ["Smartphones", "Tablets", "Smartwatches", "Audio & Accessories"],
    defaultSpecSummary: "Official Warranty • Sealed Box",
    fallbackImageUrl:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1000&q=80",
    priceRanges: [
      { id: "under-20k", label: "Under ₹20,000", min: 0, max: 20000 },
      { id: "20k-50k", label: "₹20,000 – ₹50,000", min: 20000, max: 50000 },
      { id: "50k+", label: "₹50,000 & Above", min: 50000 },
    ],
    variants: {
      enabled: true,
      label: "Storage",
      options: ["64GB", "128GB", "256GB", "512GB", "1TB"],
      excludedCategories: ["Audio & Accessories"],
    },
    specsSchema: [
      { key: "brand", label: "Brand", placeholder: "e.g. Apple, Samsung, OnePlus", type: "text", showOnCard: true },
      { key: "ram", label: "RAM", placeholder: "e.g. 8 GB / 12 GB", type: "text" },
      { key: "processor", label: "Processor", placeholder: "e.g. Snapdragon 8 Gen 3", type: "text" },
      { key: "battery", label: "Battery", placeholder: "e.g. 5000 mAh, 65W Fast Charge", type: "text" },
      { key: "color", label: "Color", placeholder: "e.g. Titanium Black", type: "text" },
      { key: "warranty", label: "Official Warranty", type: "boolean", defaultValue: true },
    ],
  },
  trustBadges: [
    {
      title: "100% Genuine & Sealed",
      subtitle: "GST invoice with official brand warranty",
      icon: "shield",
    },
    {
      title: "Best Exchange Value",
      subtitle: "Instant valuation for your old smartphone",
      icon: "sparkles",
    },
    {
      title: "Direct WhatsApp Desk",
      subtitle: "Live stock check & same-day dispatch",
      icon: "phone",
    },
  ],
};

