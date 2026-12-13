import type { Product, ProductVariant } from "@/types/product";

// Product images arrive already sorted by sort_order (see lib/api/products.ts).

const MAX_CARD_IMAGES = 5;

// Stable local sample, used only when a product has no photos at all.
function placeholderFor(p: Product): string {
  return `/samples/bag-${(Number(p.id) % 4) + 1}.svg`;
}

// The photos that represent the product as a whole: the general photos, or,
// when every photo is tied to a colour, the first photo of each colour.
function coverImages(p: Product): string[] {
  const general = p.images.filter((i) => i.variantId === null);
  if (general.length > 0) return general.map((i) => i.url);

  const seen = new Set<string | null>();
  const covers: string[] = [];
  for (const image of p.images) {
    if (seen.has(image.variantId)) continue;
    seen.add(image.variantId);
    covers.push(image.url);
  }
  return covers;
}

// Photos for a product card (no colour is chosen yet).
export function cardImages(p: Product): string[] {
  const list = coverImages(p).slice(0, MAX_CARD_IMAGES);
  return list.length > 0 ? list : [placeholderFor(p)];
}

// Photos for the product page. The chosen colour's own photos win; if that
// colour has none, fall back to the general photos.
export function galleryImages(p: Product, variantId?: string): string[] {
  const own = variantId ? p.images.filter((i) => i.variantId === variantId) : [];
  if (own.length > 0) return own.map((i) => i.url);

  const list = coverImages(p);
  return list.length > 0 ? list : [placeholderFor(p)];
}

export function getCategoryImage(imageUrl: string | null | undefined, id: string): string {
  return imageUrl ?? `/samples/bag-${(Number(id) % 4) + 1}.svg`;
}

// Units a customer can actually buy: colour stock when the product has colours,
// otherwise the product's own stock.
export function availableStock(p: Product) {
  return p.variants.length > 0 ? p.variants.reduce((sum, v) => sum + v.stock, 0) : p.stockQty;
}

// Pre-order products can be ordered at zero stock. The backend does not check
// or reduce stock for those orders, so there is no real quantity limit: cap it
// at something sensible instead.
export const PREORDER_MAX_QTY = 10;

export type Availability = "in_stock" | "preorder" | "sold_out";

// Stock in hand always wins: a pre-order product that has stock behaves like a
// normal one. Pre-order only applies once the stock reaches zero.
export function availabilityFor(isPreorder: boolean, stock: number): Availability {
  if (stock > 0) return "in_stock";
  return isPreorder ? "preorder" : "sold_out";
}

export function maxQtyFor(isPreorder: boolean, stock: number): number {
  const a = availabilityFor(isPreorder, stock);
  return a === "in_stock" ? stock : a === "preorder" ? PREORDER_MAX_QTY : 0;
}

export function productAvailability(p: Product): Availability {
  return availabilityFor(p.isPreorder, availableStock(p));
}

export function getUnitPrice(p: Product) {
  return p.discountPrice ?? p.price;
}

// Price a customer pays per unit for a given variant (variant overrides win).
export function unitPriceFor(p: Product, v?: ProductVariant) {
  return v?.discountPrice ?? v?.price ?? p.discountPrice ?? p.price;
}