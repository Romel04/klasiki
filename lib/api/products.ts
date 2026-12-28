import type { Pagination, Product, ProductQuery, ProductVariant } from "@/types/product";
import { apiEnvelope, apiJson } from "./http";

interface ApiVariant {
  id: string | number;
  name: string;
  attributes: Record<string, unknown> | null;
  price: string | number | null;
  discount_price: string | number | null;
  stock_qty: number;
  is_active: boolean;
}

interface ApiImage {
  image_url: string;
  sort_order?: number | string | null;
  // Swagger doesn't show the response shape for the colour link, so accept
  // both casings. Nested relations come back camelCase, columns snake_case.
  product_variant_id?: string | number | null;
  productVariantId?: string | number | null;
}

interface ApiProduct {
  id: string | number;
  category_id: string | number;
  category?: { id: string | number; name: string };
  name: string;
  description: string;
  price: string | number;
  discount_price: string | number | null;
  // "pcs", "set", ...
  unit?: string | null;
  stock_qty: number;
  is_best_selling: boolean;
  is_new_arrival: boolean;
  is_featured: boolean;
  is_preorder?: boolean;
  is_active?: boolean;
  images?: ApiImage[];
  // Confirmed live: nested variants come back camelCase.
  productVariants?: ApiVariant[];
  bundles?: { bundled_product_id: string | number; bundledProduct?: { is_active?: boolean } }[];
}

const positive = (v: string | number | null | undefined) => {
  if (v == null || v === "") return undefined;
  const n = Number(v);
  return n > 0 ? n : undefined;
};

// { size: "L", color: "Black" } -> { color: "Black", size: "L" }: colour is
// always picked first. Keys are lower-cased so "Size" and "size" match.
function toOptions(attributes: ApiVariant["attributes"]): Record<string, string> {
  const entries = Object.entries(attributes ?? {})
    .map(([k, v]) => [k.trim().toLowerCase(), String(v ?? "").trim()] as const)
    .filter(([k, v]) => k && v)
    .sort(([a], [b]) => Number(b === "color") - Number(a === "color"));
  return Object.fromEntries(entries);
}

function fromApiVariants(rows: ApiVariant[]): ProductVariant[] {
  const variants = rows.map((v) => {
    const options = toOptions(v.attributes);
    return {
      id: String(v.id),
      label: v.name?.trim() || Object.values(options).join(" / "),
      options,
      stock: v.stock_qty,
      price: positive(v.price),
      discountPrice: positive(v.discount_price),
    };
  });

  // The picker needs every variant to have the same option names and a unique
  // combination. If the admin data doesn't, offer the variant names instead so
  // no variant becomes impossible to choose.
  const keys = new Set(variants.map((v) => Object.keys(v.options).sort().join("|")));
  const combos = new Set(variants.map((v) => JSON.stringify(v.options).toLowerCase()));
  const usable = keys.size === 1 && !keys.has("") && combos.size === variants.length;
  return usable ? variants : variants.map((v) => ({ ...v, options: { option: v.label } }));
}

function fromApiProduct(p: ApiProduct): Product {
  const allVariants = p.productVariants ?? [];
  const active = allVariants.filter((v) => v.is_active !== false);
  const hiddenIds = new Set(allVariants.filter((v) => v.is_active === false).map((v) => String(v.id)));
  // Every variant switched off: nothing can be ordered, so show it as sold out
  // instead of selling the bare product.
  const allHidden = allVariants.length > 0 && active.length === 0;

  return {
    id: String(p.id),
    name: p.name,
    description: p.description,
    price: Number(p.price),
    discountPrice: positive(p.discount_price),
    categoryId: String(p.category_id),
    categoryName: p.category?.name,
    isFeatured: p.is_featured,
    isBestSelling: p.is_best_selling,
    isNewArrival: p.is_new_arrival,
    isPreorder: p.is_preorder === true && !allHidden,
    stockQty: allHidden ? 0 : p.stock_qty,
    isActive: p.is_active,
    images: (p.images ?? [])
      .filter((i) => Boolean(i.image_url))
      .map((i) => {
        const variantId = i.product_variant_id ?? i.productVariantId;
        return {
          url: i.image_url,
          sortOrder: Number(i.sort_order ?? 0) || 0,
          variantId: variantId == null ? null : String(variantId),
        };
      })
      .filter((i) => i.variantId === null || !hiddenIds.has(i.variantId))
      .sort((a, b) => a.sortOrder - b.sortOrder),
    variants: fromApiVariants(active),
    isSet: p.unit?.trim().toLowerCase() === "set",
    bundleIds: (p.bundles ?? [])
      .filter((b) => b.bundledProduct?.is_active !== false)
      .map((b) => String(b.bundled_product_id)),
  };
}

function toQueryString(q: ProductQuery) {
  const params = new URLSearchParams();
  Object.entries({ is_active: true, ...q }).forEach(([k, v]) => {
    if (v !== undefined && v !== "") params.set(k, String(v));
  });
  return params.toString();
}

export async function getProduct(id: string, opts: { timeoutMs?: number } = {}): Promise<Product> {
  const data = await apiJson<ApiProduct>(
    `/products/${id}`,
    {
      next: { revalidate: 60 },
      ...(opts.timeoutMs ? { signal: AbortSignal.timeout(opts.timeoutMs) } : {}),
    },
    "Failed to fetch product",
  );
  return fromApiProduct(data);
}

// GET /products returns NO images or variants, but product cards show an image
// carousel. So each listed product is enriched from GET /products/{id} (cached
// 60s, requests run in parallel). A slow/failed detail call never fails the
// list: that card simply falls back to its placeholder image.
// Better long-term: ask the backend to include `images` in the list response,
// then pass { images: false } here and delete the enrichment.
const ENRICH_TIMEOUT_MS = 8000;

export async function withDetails(items: Product[]): Promise<Product[]> {
  return Promise.all(
    items.map(async (p) => {
      try {
        // Keep everything from the detail call: stock and pre-order are adjusted
        // there when all variants are switched off.
        return await getProduct(p.id, { timeoutMs: ENRICH_TIMEOUT_MS });
      } catch {
        return p;
      }
    }),
  );
}

export async function getProducts(
  q: ProductQuery = {},
  opts: { images?: boolean } = {},
): Promise<{ items: Product[]; pagination: Pagination }> {
  const env = await apiEnvelope<ApiProduct[]>(
    `/products?${toQueryString(q)}`,
    { next: { revalidate: 60 } },
    "Failed to fetch products",
  );
  let items = env.data.map(fromApiProduct);

  if (opts.images !== false) {
    items = await withDetails(items);
  }

  return {
    items,
    pagination: env.pagination ?? { total: env.data.length, page: 1, limit: env.data.length, totalPages: 1 },
  };
}