import { storeConfig } from "@/config/store.config";

export type ProductCategory = string;

export const AVAILABLE_VARIANTS = storeConfig.catalog.variants.options;

export type ProductSpecs = Record<string, string | boolean | undefined>;

export interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  originalPrice?: number;
  type: ProductCategory;
  imageUrl: string;
  secondaryImageUrl?: string;
  secondaryImages?: string[];
  description: string;
  /** Generic key-value specifications driven by storeConfig.catalog.specsSchema */
  specs: ProductSpecs;
  /** Selectable options (e.g. sizes for textiles, storage for mobiles) */
  variants?: string[];
  featured?: boolean;
  createdAt: string;
  updatedAt?: string;

  // Legacy convenience aliases so existing saree code continues to work seamlessly
  fabric?: string;
  length?: string;
  blouseIncluded?: boolean;
  color?: string;
  sizes?: string[];
}

export interface Inquiry {
  id: string;
  productId: string;
  productName: string;
  productPrice: number;
  quantity: number;
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
  customerPincode?: string;
  customerCity?: string;
  customerState?: string;
  selectedVariant?: string;
  preferredBudget?: string;
  notes?: string;
  status: "new" | "contacted" | "completed" | "cancelled";
  createdAt: string;

  // Legacy aliases
  sareeId?: string;
  sareeName?: string;
  sareePrice?: number;
  selectedSize?: string;
}

export interface ProductFormData {
  name: string;
  price: number | "";
  originalPrice?: number | "";
  type: ProductCategory;
  imageUrl: string;
  secondaryImageUrl: string;
  secondaryImages: string[];
  description: string;
  specs: ProductSpecs;
  variants: string[];
  featured: boolean;
}

