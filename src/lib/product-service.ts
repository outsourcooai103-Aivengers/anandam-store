import { Product, Inquiry, ProductCategory, ProductSpecs } from "@/types/product";
import { storeConfig } from "@/config/store.config";
import { supabase, isSupabaseConfigured } from "./supabase";
import { compressImage } from "./image-compressor";

const LOCAL_STORAGE_KEY = storeConfig.storage.localProductsKey;
const LOCAL_INQUIRIES_KEY = storeConfig.storage.localInquiriesKey;
const PRODUCTS_TABLE = storeConfig.storage.supabaseProductsTable;
const INQUIRIES_TABLE = storeConfig.storage.supabaseInquiriesTable;
const STORAGE_BUCKET = storeConfig.storage.supabaseBucket;
const IS_LEGACY_SAREE_TABLE = PRODUCTS_TABLE === "sarees";

function getLocalProducts(): Product[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!stored) return [];
    const items = JSON.parse(stored);
    if (Array.isArray(items)) {
      return items
        .filter((s: Product) => !s.id?.startsWith("prod-"))
        .map(normalizeProduct);
    }
    return [];
  } catch {
    return [];
  }
}

function saveLocalProducts(products: Product[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(products));
  } catch {
    try {
      const sanitized = products.map((p) => ({
        ...p,
        imageUrl: p.imageUrl?.startsWith("data:")
          ? storeConfig.catalog.fallbackImageUrl
          : p.imageUrl,
        secondaryImageUrl: p.secondaryImageUrl?.startsWith("data:")
          ? undefined
          : p.secondaryImageUrl,
      }));
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(sanitized));
    } catch {
      // Storage fully saturated, ignore silently
    }
  }
}

function getLocalInquiries(): Inquiry[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(LOCAL_INQUIRIES_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveLocalInquiries(inquiries: Inquiry[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_INQUIRIES_KEY, JSON.stringify(inquiries));
  } catch {
    // ignore
  }
}

function normalizeProduct(p: Partial<Product>): Product {
  const specs: ProductSpecs = {
    ...(p.specs || {}),
  };
  if (p.fabric !== undefined && specs.fabric === undefined) specs.fabric = p.fabric;
  if (p.color !== undefined && specs.color === undefined) specs.color = p.color;
  if (p.length !== undefined && specs.length === undefined) specs.length = p.length;
  if (p.blouseIncluded !== undefined && specs.blouseIncluded === undefined) {
    specs.blouseIncluded = p.blouseIncluded;
  }

  const variants = p.variants ?? p.sizes;

  return {
    id: p.id || "",
    name: p.name || "",
    slug: p.slug || p.id || "",
    price: Number(p.price || 0),
    originalPrice: p.originalPrice ? Number(p.originalPrice) : undefined,
    type: p.type || storeConfig.catalog.categories[0] || "Product",
    imageUrl: p.imageUrl || storeConfig.catalog.fallbackImageUrl,
    secondaryImageUrl: p.secondaryImageUrl,
    secondaryImages: p.secondaryImages,
    description: p.description || "",
    specs,
    variants,
    featured: Boolean(p.featured),
    createdAt: p.createdAt || new Date().toISOString(),
    updatedAt: p.updatedAt,
    fabric: typeof specs.fabric === "string" ? specs.fabric : p.fabric,
    color: typeof specs.color === "string" ? specs.color : p.color,
    length: typeof specs.length === "string" ? specs.length : p.length,
    blouseIncluded:
      typeof specs.blouseIncluded === "boolean" ? specs.blouseIncluded : p.blouseIncluded,
    sizes: variants,
  };
}

function parseStringArray(val: unknown): string[] {
  if (Array.isArray(val)) return val.filter(Boolean);
  if (typeof val === "string" && val.trim()) {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed.filter(Boolean);
    } catch {
      return val.split(",").map((s) => s.trim()).filter(Boolean);
    }
  }
  return [];
}

function mapDbRowToProduct(row: any): Product {
  let secImg = row.secondary_image_url;
  let secImages: string[] = parseStringArray(row.secondary_images);
  if (!secImg && secImages.length > 0) secImg = secImages[0];

  let variants: string[] = parseStringArray(row.variants ?? row.sizes);
  let description: string = row.description || "";

  // Parse embedded fallback metadata from description
  const sizeMatch = description.match(/<!--(?:SIZES|VARIANTS):(.*?)-->/);
  if (sizeMatch && sizeMatch[1]) {
    try {
      const parsed = JSON.parse(sizeMatch[1]);
      if (Array.isArray(parsed) && parsed.length > 0 && variants.length === 0) {
        variants = parsed;
      }
    } catch {
      // ignore
    }
    description = description.replace(/<!--(?:SIZES|VARIANTS):.*?-->/g, "").trim();
  }

  const secImgMatch = description.match(/<!--SEC_IMAGES:(.*?)-->/);
  if (secImgMatch && secImgMatch[1]) {
    try {
      const parsedImages = JSON.parse(secImgMatch[1]);
      if (Array.isArray(parsedImages) && secImages.length === 0) {
        secImages = parsedImages;
        if (!secImg && parsedImages.length > 0) secImg = parsedImages[0];
      }
    } catch {
      // ignore
    }
    description = description.replace(/<!--SEC_IMAGES:.*?-->/g, "").trim();
  }

  let embeddedSpecs: ProductSpecs = {};
  const specsMatch = description.match(/<!--SPECS:(.*?)-->/);
  if (specsMatch && specsMatch[1]) {
    try {
      const parsedSpecs = JSON.parse(specsMatch[1]);
      if (parsedSpecs && typeof parsedSpecs === "object") {
        embeddedSpecs = parsedSpecs;
      }
    } catch {
      // ignore
    }
    description = description.replace(/<!--SPECS:.*?-->/g, "").trim();
  }

  const dbSpecs: ProductSpecs =
    row.specs && typeof row.specs === "object" ? row.specs : {};

  const specs: ProductSpecs = {
    ...embeddedSpecs,
    ...dbSpecs,
  };

  if (row.fabric && specs.fabric === undefined) specs.fabric = row.fabric;
  if (row.color && specs.color === undefined) specs.color = row.color;
  if (row.length && specs.length === undefined) specs.length = row.length;
  if (row.blouse_included !== undefined && specs.blouseIncluded === undefined) {
    specs.blouseIncluded = Boolean(row.blouse_included);
  }

  return normalizeProduct({
    id: row.id,
    name: row.name,
    slug: row.slug || row.id,
    price: Number(row.price),
    originalPrice: row.original_price ? Number(row.original_price) : undefined,
    type: (row.type as ProductCategory) || storeConfig.catalog.categories[0] || "Product",
    imageUrl: row.image_url,
    secondaryImageUrl: secImg || undefined,
    secondaryImages: secImages.length > 0 ? secImages : undefined,
    variants: variants.length > 0 ? variants : undefined,
    description,
    specs,
    featured: Boolean(row.featured),
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || undefined,
  });
}

function mapProductToDbRow(product: Partial<Product>): Record<string, any> {
  const row: Record<string, any> = {};
  if (product.name !== undefined) row.name = product.name;
  if (product.slug !== undefined) row.slug = product.slug;
  if (product.price !== undefined) row.price = product.price;
  if (product.originalPrice !== undefined) row.original_price = product.originalPrice;
  if (product.type !== undefined) row.type = product.type;
  if (product.imageUrl !== undefined) row.image_url = product.imageUrl;

  if (product.secondaryImages !== undefined) {
    row.secondary_images = product.secondaryImages;
  } else if (product.secondaryImageUrl !== undefined) {
    row.secondary_images = product.secondaryImageUrl ? [product.secondaryImageUrl] : [];
  }

  const variants = product.variants ?? product.sizes;
  if (variants !== undefined) {
    if (IS_LEGACY_SAREE_TABLE) {
      row.sizes = variants;
    } else {
      row.variants = variants;
    }
  }

  const specs: ProductSpecs = { ...(product.specs || {}) };
  if (product.fabric !== undefined) specs.fabric = product.fabric;
  if (product.color !== undefined) specs.color = product.color;
  if (product.length !== undefined) specs.length = product.length;
  if (product.blouseIncluded !== undefined) specs.blouseIncluded = product.blouseIncluded;

  if (IS_LEGACY_SAREE_TABLE) {
    if (specs.fabric !== undefined) row.fabric = specs.fabric;
    if (specs.length !== undefined) row.length = specs.length;
    if (specs.blouseIncluded !== undefined) row.blouse_included = specs.blouseIncluded;
    if (specs.color !== undefined) row.color = specs.color;
  } else if (Object.keys(specs).length > 0) {
    row.specs = specs;
  }

  let desc = product.description !== undefined ? product.description : "";
  desc = desc
    .replace(/<!--(?:SIZES|VARIANTS):.*?-->/g, "")
    .replace(/<!--SEC_IMAGES:.*?-->/g, "")
    .replace(/<!--SPECS:.*?-->/g, "")
    .trim();

  if (variants !== undefined) {
    desc += `\n<!--SIZES:${JSON.stringify(variants)}-->`;
  }
  if (product.secondaryImages && product.secondaryImages.length > 0) {
    desc += `\n<!--SEC_IMAGES:${JSON.stringify(product.secondaryImages)}-->`;
  }
  if (Object.keys(specs).length > 0) {
    desc += `\n<!--SPECS:${JSON.stringify(specs)}-->`;
  }

  if (
    product.description !== undefined ||
    variants !== undefined ||
    (product.secondaryImages && product.secondaryImages.length > 0) ||
    Object.keys(specs).length > 0
  ) {
    row.description = desc;
  }

  if (product.featured !== undefined) row.featured = product.featured;
  row.updated_at = new Date().toISOString();
  return row;
}

export async function checkStorageBucketExists(): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { data, error } = await supabase.storage.getBucket(STORAGE_BUCKET);
    return !error && Boolean(data);
  } catch {
    return false;
  }
}

export async function fetchAllProducts(): Promise<{ data: Product[]; error: string | null }> {
  try {
    const local = getLocalProducts();
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from(PRODUCTS_TABLE)
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.warn("Supabase fetchAllProducts error, using local fallback:", error);
        return { data: local, error: null };
      }

      if (data) {
        const dbProducts = data.map(mapDbRowToProduct);
        const dbIds = new Set(dbProducts.map((p) => p.id));
        const dbSlugs = new Set(dbProducts.map((p) => p.slug));
        const uniqueLocal = local.filter((p) => !dbIds.has(p.id) && !dbSlugs.has(p.slug));
        return { data: [...uniqueLocal, ...dbProducts], error: null };
      }

      return { data: local, error: null };
    }

    return { data: local, error: null };
  } catch (err) {
    console.error("fetchAllProducts error:", err);
    return { data: getLocalProducts(), error: null };
  }
}

export async function fetchProductById(
  idOrSlug: string
): Promise<{ data: Product | null; error: string | null }> {
  try {
    if (isSupabaseConfigured && supabase) {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
      const query = isUuid
        ? supabase.from(PRODUCTS_TABLE).select("*").eq("id", idOrSlug).maybeSingle()
        : supabase.from(PRODUCTS_TABLE).select("*").eq("slug", idOrSlug).maybeSingle();

      const { data, error } = await query;
      if (!error && data) {
        return { data: mapDbRowToProduct(data), error: null };
      }
    }

    const local = getLocalProducts();
    const found = local.find((p) => p.id === idOrSlug || p.slug === idOrSlug) || null;
    return { data: found, error: found ? null : "Product not found in catalogue." };
  } catch {
    const local = getLocalProducts();
    const found = local.find((p) => p.id === idOrSlug || p.slug === idOrSlug) || null;
    return { data: found, error: null };
  }
}

export async function createProduct(
  productInput: Omit<Product, "id" | "createdAt">
): Promise<{ data: Product | null; error: string | null }> {
  try {
    const slug =
      productInput.slug ||
      productInput.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "") + `-${Date.now().toString().slice(-4)}`;

    const newProduct = normalizeProduct({
      ...productInput,
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `prod-${Date.now()}`,
      slug,
      createdAt: new Date().toISOString(),
    });

    if (isSupabaseConfigured && supabase) {
      const dbPayload = mapProductToDbRow(newProduct);
      dbPayload.slug = slug;
      dbPayload.created_at = newProduct.createdAt;

      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        newProduct.id
      );
      if (isUuid) {
        dbPayload.id = newProduct.id;
      }

      let { data, error } = await supabase.from(PRODUCTS_TABLE).insert(dbPayload).select().single();

      if (
        error &&
        (error.code === "PGRST204" ||
          error.message?.toLowerCase().includes("column") ||
          error.message?.toLowerCase().includes("sizes") ||
          error.message?.toLowerCase().includes("variants") ||
          error.message?.toLowerCase().includes("specs") ||
          error.message?.toLowerCase().includes("secondary_images"))
      ) {
        delete dbPayload.sizes;
        delete dbPayload.variants;
        delete dbPayload.specs;
        delete dbPayload.secondary_images;
        delete dbPayload.secondary_image_url;
        const retry = await supabase.from(PRODUCTS_TABLE).insert(dbPayload).select().single();
        data = retry.data;
        error = retry.error;
      }

      if (!error && data) {
        const created = mapDbRowToProduct(data);
        const current = getLocalProducts();
        saveLocalProducts([created, ...current.filter((p) => p.id !== created.id)]);
        return { data: created, error: null };
      }

      return {
        data: null,
        error: "Unable to save product right now. Please check your internet connection and try again.",
      };
    }

    const current = getLocalProducts();
    saveLocalProducts([newProduct, ...current]);
    return { data: newProduct, error: null };
  } catch (err) {
    console.error("createProduct caught exception:", err);
    return { data: null, error: "Unable to save product right now. Please try again." };
  }
}

export async function updateProduct(
  id: string,
  updates: Partial<Product>
): Promise<{ data: Product | null; error: string | null }> {
  try {
    if (isSupabaseConfigured && supabase) {
      const dbPayload = mapProductToDbRow(updates);
      let { data, error } = await supabase
        .from(PRODUCTS_TABLE)
        .update(dbPayload)
        .eq("id", id)
        .select()
        .single();

      if (
        error &&
        (error.code === "PGRST204" ||
          error.message?.toLowerCase().includes("column") ||
          error.message?.toLowerCase().includes("sizes") ||
          error.message?.toLowerCase().includes("variants") ||
          error.message?.toLowerCase().includes("specs") ||
          error.message?.toLowerCase().includes("secondary_images"))
      ) {
        delete dbPayload.sizes;
        delete dbPayload.variants;
        delete dbPayload.specs;
        delete dbPayload.secondary_images;
        delete dbPayload.secondary_image_url;
        const retry = await supabase
          .from(PRODUCTS_TABLE)
          .update(dbPayload)
          .eq("id", id)
          .select()
          .single();
        data = retry.data;
        error = retry.error;
      }

      if (!error && data) {
        const updated = mapDbRowToProduct(data);
        const current = getLocalProducts();
        const idx = current.findIndex((p) => p.id === id);
        if (idx !== -1) {
          current[idx] = updated;
          saveLocalProducts(current);
        }
        return { data: updated, error: null };
      }
    }

    const current = getLocalProducts();
    const index = current.findIndex((p) => p.id === id);
    if (index === -1) {
      return { data: null, error: "The product you wish to edit does not exist." };
    }
    const updatedItem = normalizeProduct({
      ...current[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    });
    current[index] = updatedItem;
    saveLocalProducts(current);
    return { data: updatedItem, error: null };
  } catch {
    return {
      data: null,
      error: "Failed to save product updates. Please try again.",
    };
  }
}

export function extractStoragePath(url: string, bucket = STORAGE_BUCKET): string | null {
  if (!url || typeof url !== "string") return null;
  try {
    const marker = `/${bucket}/`;
    const index = url.indexOf(marker);
    if (index === -1) return null;
    let path = url.slice(index + marker.length);
    path = path.split("?")[0].split("#")[0];
    return decodeURIComponent(path);
  } catch {
    return null;
  }
}

export async function deleteStorageImages(urls: (string | undefined | null)[]): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  const paths: string[] = [];
  for (const u of urls) {
    if (!u) continue;
    const path = extractStoragePath(u, STORAGE_BUCKET);
    if (path && !paths.includes(path)) {
      paths.push(path);
    }
  }

  if (paths.length > 0) {
    try {
      await supabase.storage.from(STORAGE_BUCKET).remove(paths);
    } catch (err) {
      console.error("Storage image removal notice:", err);
    }
  }
}

export async function deleteProduct(
  id: string,
  extraImageUrls?: string[]
): Promise<{ success: boolean; error: string | null }> {
  try {
    const imagesToDelete: string[] = extraImageUrls ? [...extraImageUrls] : [];

    const local = getLocalProducts();
    const found = local.find((p) => p.id === id);
    if (found) {
      if (found.imageUrl) imagesToDelete.push(found.imageUrl);
      if (found.secondaryImageUrl) imagesToDelete.push(found.secondaryImageUrl);
      if (Array.isArray(found.secondaryImages)) {
        imagesToDelete.push(...found.secondaryImages);
      }
    }

    if (isSupabaseConfigured && supabase) {
      const { data: dbItem } = await supabase
        .from(PRODUCTS_TABLE)
        .select("image_url, secondary_images")
        .eq("id", id)
        .maybeSingle();

      if (dbItem) {
        if (dbItem.image_url) imagesToDelete.push(dbItem.image_url);
        if (Array.isArray(dbItem.secondary_images)) {
          imagesToDelete.push(...dbItem.secondary_images);
        }
      }

      if (imagesToDelete.length > 0) {
        await deleteStorageImages(imagesToDelete);
      }

      await supabase.from(PRODUCTS_TABLE).delete().eq("id", id);
    } else if (imagesToDelete.length > 0) {
      await deleteStorageImages(imagesToDelete);
    }

    const filtered = local.filter((p) => p.id !== id);
    saveLocalProducts(filtered);
    return { success: true, error: null };
  } catch {
    return { success: false, error: "Could not remove product. Please try again." };
  }
}

export async function uploadProductImage(
  file: File
): Promise<{ url: string | null; error: string | null; compressionInfo?: string }> {
  try {
    const { file: compressedFile, dataUrl, compressionRatio, compressedSize } = await compressImage(file);
    const sizeKb = Math.round(compressedSize / 1024);
    const compressionInfo = `Compressed by ${compressionRatio} to ${sizeKb} KB`;

    if (isSupabaseConfigured && supabase) {
      const fileName = `${Date.now()}-${compressedFile.name}`;
      const filePath = `products/${fileName}`;

      try {
        const { data, error } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(filePath, compressedFile, {
            cacheControl: "31536000",
            contentType: "image/webp",
            upsert: true,
          });

        if (!error && data) {
          const { data: publicUrlData } = supabase.storage
            .from(STORAGE_BUCKET)
            .getPublicUrl(data.path);

          return {
            url: publicUrlData.publicUrl,
            error: null,
            compressionInfo,
          };
        }

        console.warn("Supabase storage upload notice, falling back to optimized inline image:", error);
      } catch (uploadErr) {
        console.warn("Supabase storage upload exception, falling back to optimized inline image:", uploadErr);
      }
    }

    if (dataUrl) {
      return {
        url: dataUrl,
        error: null,
        compressionInfo,
      };
    }

    return {
      url: null,
      error: "Unable to upload image right now. Please check your connection and try again.",
    };
  } catch (err) {
    console.error("uploadProductImage error:", err);
    return {
      url: null,
      error: "Unable to upload image right now. Please check your connection and try again.",
    };
  }
}

export async function submitInquiry(
  inquiry: Omit<Inquiry, "id" | "createdAt" | "status">
): Promise<{ data: Inquiry | null; error: string | null }> {
  try {
    const address = [
      inquiry.customerAddress?.trim(),
      inquiry.customerCity?.trim(),
      inquiry.customerState?.trim(),
    ]
      .filter(Boolean)
      .join(", ");

    const variantValue = inquiry.selectedVariant ?? inquiry.selectedSize;
    const preferences: string[] = [];
    if (variantValue) {
      preferences.push(`${storeConfig.catalog.variants.label}: ${variantValue}`);
    }
    if (inquiry.preferredBudget) preferences.push(`Budget: ${inquiry.preferredBudget}`);
    if (inquiry.customerCity || inquiry.customerState) {
      preferences.push(
        `Location: ${[inquiry.customerCity, inquiry.customerState].filter(Boolean).join(", ")}`
      );
    }

    let detailedNotes = inquiry.notes?.trim() || "";
    if (preferences.length > 0) {
      const meta = `[${preferences.join(" | ")}]`;
      detailedNotes = detailedNotes ? `${meta} ${detailedNotes}` : meta;
    }

    const cityState =
      [inquiry.customerCity, inquiry.customerState].filter(Boolean).join(", ") || address;

    const productId = inquiry.productId || inquiry.sareeId || "";
    const productName = inquiry.productName || inquiry.sareeName || "";
    const productPrice = inquiry.productPrice ?? inquiry.sareePrice ?? 0;

    const newInquiry: Inquiry = {
      ...inquiry,
      productId,
      productName,
      productPrice,
      selectedVariant: variantValue,
      customerAddress: address,
      customerCity: cityState,
      notes: detailedNotes,
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `inq-${Date.now()}`,
      status: "new",
      createdAt: new Date().toISOString(),
    };

    if (isSupabaseConfigured && supabase) {
      const dbInquiry: Record<string, unknown> = IS_LEGACY_SAREE_TABLE
        ? {
            saree_id: productId,
            saree_name: productName,
            saree_price: productPrice,
            quantity: inquiry.quantity,
            customer_name: inquiry.customerName,
            customer_phone: inquiry.customerPhone,
            customer_city: cityState || null,
            notes: detailedNotes || null,
            status: "new",
          }
        : {
            product_id: productId,
            product_name: productName,
            product_price: productPrice,
            quantity: inquiry.quantity,
            customer_name: inquiry.customerName,
            customer_phone: inquiry.customerPhone,
            customer_city: cityState || null,
            notes: detailedNotes || null,
            status: "new",
          };

      await supabase.from(INQUIRIES_TABLE).insert(dbInquiry);
    }

    const list = getLocalInquiries();
    saveLocalInquiries([newInquiry, ...list]);
    return { data: newInquiry, error: null };
  } catch {
    return {
      data: null,
      error: "Unable to log inquiry. You can still message directly via WhatsApp.",
    };
  }
}

export async function fetchInquiries(): Promise<{ data: Inquiry[]; error: string | null }> {
  try {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from(INQUIRIES_TABLE)
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) {
        return {
          data: data.map((d: any) => ({
            id: d.id,
            productId: d.product_id ?? d.saree_id,
            productName: d.product_name ?? d.saree_name,
            productPrice: Number(d.product_price ?? d.saree_price ?? 0),
            quantity: d.quantity,
            customerName: d.customer_name,
            customerPhone: d.customer_phone,
            customerAddress: d.customer_city || undefined,
            customerCity: d.customer_city,
            notes: d.notes,
            status: d.status,
            createdAt: d.created_at,
          })),
          error: null,
        };
      }
    }

    return { data: getLocalInquiries(), error: null };
  } catch {
    return { data: getLocalInquiries(), error: null };
  }
}

export async function updateInquiryStatus(
  id: string,
  status: Inquiry["status"]
): Promise<{ success: boolean; error: string | null }> {
  try {
    if (isSupabaseConfigured && supabase) {
      await supabase.from(INQUIRIES_TABLE).update({ status }).eq("id", id);
    }
    const current = getLocalInquiries();
    const updated = current.map((i) => (i.id === id ? { ...i, status } : i));
    saveLocalInquiries(updated);
    return { success: true, error: null };
  } catch {
    return { success: false, error: "Failed to update status." };
  }
}
