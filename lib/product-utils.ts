import type { Product, ProductVariant } from "@/types/product";

// Product images arrive already sorted by sort_order (see lib/api/products.ts).

const MAX_CARD_IMAGES = 5;

// Neutral tile, used only when a product has no photos at all.
export const NO_PHOTO = "/no-photo.svg";

// The photos that represent the product as a whole: the general photos, or,
// when every photo is tied to a colour, the first photo of each colour.
function coverImages(p: Product): string[] {
  const general = p.images.filter((i) => i.variantId === null);
  if (general.length > 0) return general.map((i) => i.url);

  // Sizes of one colour share a cover, so group by colour where there is one.
  const colorOf = new Map(p.variants.map((v) => [v.id, v.options.color ?? v.id]));
  const seen = new Set<string | null>();
  const covers: string[] = [];
  for (const image of p.images) {
    const group = image.variantId === null ? null : (colorOf.get(image.variantId) ?? image.variantId);
    if (seen.has(group)) continue;
    seen.add(group);
    covers.push(image.url);
  }
  return covers;
}

// Photos for a product card (no colour is chosen yet).
export function cardImages(p: Product): string[] {
  const list = coverImages(p).slice(0, MAX_CARD_IMAGES);
  return list.length > 0 ? list : [NO_PHOTO];
}

// Photos for the product page. The chosen variant's own photos win, then
// photos of the same colour in another size, then the general photos.
export function galleryImages(p: Product, variantId?: string): string[] {
  const own = variantId ? p.images.filter((i) => i.variantId === variantId) : [];
  if (own.length > 0) return own.map((i) => i.url);

  const color = p.variants.find((v) => v.id === variantId)?.options.color;
  if (color) {
    const sibling = p.variants.find(
      (v) => v.options.color === color && p.images.some((i) => i.variantId === v.id),
    );
    if (sibling) return p.images.filter((i) => i.variantId === sibling.id).map((i) => i.url);
  }

  const list = coverImages(p);
  return list.length > 0 ? list : [NO_PHOTO];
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

// The variant a product page opens on: the cheapest one in stock, so the price
// matches the one on the card. Falls back to a pre-order one, then the first.
export function defaultVariant(p: Product): ProductVariant | undefined {
  const inStock = p.variants.filter((v) => v.stock > 0);
  const pool = inStock.length > 0 ? inStock : p.variants;
  return pool.reduce<ProductVariant | undefined>(
    (best, v) => (!best || unitPriceFor(p, v) < unitPriceFor(p, best) ? v : best),
    undefined,
  );
}

// What a card shows. `from` is true when variants cost different amounts.
export function cardPrice(p: Product): { price: number; original: number; from: boolean } {
  const v = defaultVariant(p);
  const prices = new Set(p.variants.map((x) => unitPriceFor(p, x)));
  return { price: unitPriceFor(p, v), original: v?.price ?? p.price, from: prices.size > 1 };
}

const SIZE_ORDER = ["xxs", "xs", "s", "m", "l", "xl", "xxl", "2xl", "xxxl", "3xl", "4xl", "5xl"];

// Sizes read small to large; numbers count up; anything else keeps its order.
export function sortOptionValues(values: string[]): string[] {
  const rank = (v: string) => {
    const i = SIZE_ORDER.indexOf(v.toLowerCase());
    return i >= 0 ? i : Number.parseFloat(v);
  };
  return values.every((v) => !Number.isNaN(rank(v))) ? [...values].sort((a, b) => rank(a) - rank(b)) : values;
}

// Price a customer pays per unit for a given variant (variant overrides win).
export function unitPriceFor(p: Product, v?: ProductVariant) {
  return v?.discountPrice ?? v?.price ?? p.discountPrice ?? p.price;
}