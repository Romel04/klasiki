"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import type { Product, ProductVariant } from "@/types/product";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { useCartStore } from "@/lib/cart/cart-store";
import { useCartUi } from "@/lib/cart/cart-ui-store";
import { availabilityFor, galleryImages, maxQtyFor, unitPriceFor } from "@/lib/product-utils";
import { formatPrice } from "@/lib/format";
import { categoryPath } from "@/lib/slug";
import { swatchColor } from "@/lib/colors";
import { ProductGallery } from "./product-gallery";

export function ProductDetail({ product }: { product: Product }) {
  const add = useCartStore((s) => s.add);
  const openCart = useCartUi((s) => s.setOpen);
  // "variantId:qty" of the last add. The button says "Go to cart" while the
  // current choice matches it; changing colour or quantity brings "Add to cart" back.
  const [addedKey, setAddedKey] = useState<string | null>(null);

  // A product with no variants can still be bought: use a synthetic "base-…"
  // variant id (checkout must send product_variant_id as undefined for these).
  const hasVariants = product.variants.length > 0;
  const variants: ProductVariant[] = hasVariants
    ? product.variants
    : [{ id: `base-${product.id}`, color: "Standard", stock: product.stockQty }];

  const [variantId, setVariantId] = useState(
    () => (variants.find((v) => v.stock > 0) ?? variants[0]).id,
  );
  const [qty, setQty] = useState(1);

  const selected = variants.find((v) => v.id === variantId) ?? variants[0];
  const original = selected.price ?? product.price;
  const unit = unitPriceFor(product, hasVariants ? selected : undefined);
  const onSale = unit < original;
  const availability = availabilityFor(product.isPreorder, selected.stock);
  const soldOut = availability === "sold_out";
  const preorder = availability === "preorder";
  const maxQty = maxQtyFor(product.isPreorder, selected.stock);
  const inCart = useCartStore((s) => s.lines.some((l) => l.variantId === selected.id));
  const showGo = !soldOut && inCart && addedKey === `${selected.id}:${qty}`;

  // Photos follow the chosen colour. The synthetic "base-…" id never matches a
  // photo, so products without variants just get their general photos.
  const images = galleryImages(product, hasVariants ? selected.id : undefined);

  function handleAdd() {
    add({
      productId: product.id,
      variantId: selected.id,
      name: product.name,
      color: selected.color,
      unitPrice: unit,
      quantity: qty,
      image: images[0],
      maxStock: maxQty,
      isPreorder: preorder,
      originalPrice: original,
    });
    setAddedKey(`${selected.id}:${qty}`);
    toast.success(preorder ? `${product.name} added to cart as a pre-order` : `${product.name} added to cart`);
  }

  function handleClick() {
    if (showGo) openCart(true);
    else handleAdd();
  }

  // Keyed on the label so the text slides in fresh each time it changes.
  const buttonLabel = (
    <span key={showGo ? "go" : soldOut ? "sold" : preorder ? "pre" : "add"} className="anim-label-swap inline-flex items-center justify-center gap-2">
      {soldOut ? "Sold out" : showGo ? "Go to cart" : preorder ? "Pre-order" : "Add to cart"}
      {showGo && <HugeiconsIcon icon={ArrowRight01Icon} size={14} strokeWidth={2} />}
    </span>
  );
  const buttonTone = showGo
    ? "bg-background text-foreground hover:bg-foreground hover:text-background"
    : "bg-foreground text-background hover:bg-foreground/90";

  return (
    <>
      <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-10 pb-28 md:grid-cols-2 md:gap-14 md:px-6 md:py-14 md:pb-14">
        {/* Gallery */}
        <ProductGallery key={images.join("|")} images={images} alt={product.name} />

        {/* Details */}
        <div className="max-w-md">
          {product.categoryName && (
            <Link
              href={categoryPath({ id: product.categoryId, name: product.categoryName })}
              className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground underline-offset-4 hover:underline"
            >
              {product.categoryName}
            </Link>
          )}
          <h1 className="mt-2 font-serif text-3xl font-medium leading-tight md:text-4xl">{product.name}</h1>
          <p className="mt-3 text-lg">
            {onSale ? (
              <>
                <span className="font-medium text-sale">{formatPrice(unit)}</span>{" "}
                <span className="text-sm text-muted-foreground line-through">{formatPrice(original)}</span>
              </>
            ) : (
              <span className="font-medium">{formatPrice(unit)}</span>
            )}
          </p>

          {hasVariants && (
            <div className="mt-8">
              <p className="mb-3 text-[11px] uppercase tracking-[0.18em]">
                Color: <span className="text-muted-foreground">{selected.color}</span>
              </p>
              <div className="flex flex-wrap gap-3">
                {variants.map((v) => (
                  <VariantOption
                    key={v.id}
                    variant={v}
                    isPreorder={product.isPreorder}
                    selected={v.id === variantId}
                    onSelect={() => {
                      setVariantId(v.id);
                      setQty(1);
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 flex items-center gap-4">
            <div className="flex items-center border border-border">
              <button
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="h-11 w-11 hover:bg-muted"
              >
                −
              </button>
              <span className="w-10 text-center text-sm" aria-live="polite">{qty}</span>
              <button
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                disabled={qty >= maxQty}
                className="h-11 w-11 hover:bg-muted disabled:opacity-40"
              >
                +
              </button>
            </div>
            <p className={`text-xs ${availability === "in_stock" && selected.stock <= 5 ? "text-sale" : "text-muted-foreground"}`}>
              {soldOut
                ? "Out of stock"
                : preorder
                  ? "Pre-order"
                  : selected.stock <= 5
                    ? `Only ${selected.stock} left`
                    : "In stock"}
            </p>
          </div>

          <button
            onClick={handleClick}
            disabled={soldOut}
            className={`mt-6 w-full overflow-hidden border border-foreground py-4 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors duration-300 disabled:cursor-not-allowed disabled:border-muted-foreground disabled:bg-muted-foreground disabled:text-background ${buttonTone}`}
          >
            {buttonLabel}
          </button>

          {preorder && (
            <p className="mt-4 border border-border px-3 py-2 text-xs leading-relaxed">
              This colour is out of stock right now. Order it as a pre-order and we will ship it as soon as it is
              back in stock.
            </p>
          )}

          <p className="mt-4 text-xs text-muted-foreground">
            Cash on delivery. Delivery charge is added at checkout by district.
          </p>

          <div className="mt-10 border-t border-border">
            {product.description && (
              <Section title="Details" defaultOpen>
                <p className="whitespace-pre-line">{product.description}</p>
              </Section>
            )}
            <Section title="Delivery" defaultOpen={!product.description}>
              <p>
                Cash on delivery across Bangladesh. The delivery charge depends on your district and is shown
                at checkout before you place the order.
              </p>
            </Section>
            <Section title="Exchange & returns">
              <p>
                See our{" "}
                <Link href="/exchange-return" className="underline underline-offset-4">
                  exchange and return policy
                </Link>
                .
              </p>
            </Section>
          </div>
        </div>
      </div>

      {/* Sticky add-to-cart (mobile) */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-4 border-t border-border bg-background px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 md:hidden">
        <p className="text-sm font-medium">{formatPrice(unit)}</p>
        <button
          onClick={handleClick}
          disabled={soldOut}
          className={`flex-1 overflow-hidden border border-foreground py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors duration-300 disabled:cursor-not-allowed disabled:border-muted-foreground disabled:bg-muted-foreground disabled:text-background ${buttonTone}`}
        >
          {buttonLabel}
        </button>
      </div>
    </>
  );
}

function VariantOption({
  variant,
  isPreorder,
  selected,
  onSelect,
}: {
  variant: ProductVariant;
  isPreorder: boolean;
  selected: boolean;
  onSelect: () => void;
}) {
  // Out of stock only blocks the colour when it cannot be pre-ordered.
  const out = availabilityFor(isPreorder, variant.stock) === "sold_out";
  const hex = swatchColor(variant.color);

  if (!hex) {
    // Unknown colour name: fall back to a text chip.
    return (
      <button
        onClick={onSelect}
        disabled={out}
        aria-pressed={selected}
        className={`border px-4 py-2 text-xs uppercase tracking-[0.12em] transition-colors disabled:cursor-not-allowed disabled:text-muted-foreground disabled:line-through ${
          selected ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground"
        }`}
      >
        {variant.color}
      </button>
    );
  }

  return (
    <button
      onClick={onSelect}
      disabled={out}
      aria-pressed={selected}
      aria-label={out ? `${variant.color} (sold out)` : variant.color}
      title={out ? `${variant.color} — sold out` : variant.stock <= 0 ? `${variant.color} — pre-order` : variant.color}
      className={`relative h-9 w-9 border border-border p-0.5 transition-colors disabled:cursor-not-allowed ${
        selected ? "outline outline-1 outline-offset-2 outline-foreground" : "hover:border-foreground"
      }`}
    >
      <span className="block h-full w-full" style={{ backgroundColor: hex }} />
      {out && (
        <span className="absolute inset-0 bg-[linear-gradient(to_top_right,transparent_47%,#9ca3af_47%,#9ca3af_53%,transparent_53%)]" />
      )}
    </button>
  );
}

function Section({
  title,
  defaultOpen,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details open={defaultOpen} className="group/section border-b border-border">
      <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-[11px] uppercase tracking-[0.18em] [&::-webkit-details-marker]:hidden">
        {title}
        <span aria-hidden className="text-base leading-none group-open/section:hidden">+</span>
        <span aria-hidden className="hidden text-base leading-none group-open/section:inline">−</span>
      </summary>
      <div className="pb-5 text-sm leading-relaxed text-foreground/80">{children}</div>
    </details>
  );
}