import { Product, ProductCategory } from "@/types/product";
import { storeConfig } from "@/config/store.config";

export const PRODUCT_CATEGORIES: ProductCategory[] = storeConfig.catalog.categories;

export const INITIAL_PRODUCTS: Product[] = [];
export const INITIAL_SAREES: Product[] = INITIAL_PRODUCTS;
