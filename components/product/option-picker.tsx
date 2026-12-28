"use client";

import type { Product, ProductVariant } from "@/types/product";
import { availabilityFor, sortOptionValues } from "@/lib/product-utils";
import { swatchColor } from "@/lib/colors";

const LABELS: Record<string, string> = { color: "Colour", colour: "Colour" };
const labelFor = (key: string) => LABELS[key] ?? key.charAt(0).toUpperCase() + key.slice(1);

// One row per option (colour, then size, ...). Each row only offers what exists
// for the rows above it, so an impossible combination can't be picked.
export function OptionPicker({
  product,
  selected,
  onSelect,
}: {
  product: Product;
  selected: ProductVariant;
  onSelect: (v: ProductVariant) => void;
}) {
  const keys = Object.keys(selected.options);
  const orderable = (v: ProductVariant) => availabilityFor(product.isPreorder, v.stock) !== "sold_out";

  return (
    <div className="mt-8 space-y-6">
      {keys.map((key, depth) => {
        const above = keys.slice(0, depth);
        const inReach = product.variants.filter((v) => above.every((k) => v.options[k] === selected.options[k]));
        // List every value the product comes in, so a missing size is visibly missing.
        const values = sortOptionValues([...new Set(product.variants.map((v) => v.options[key]))]);

        // Keep the customer's other choices (e.g. size L) when they still exist.
        const candidateFor = (value: string) => {
          const matches = inReach.filter((v) => v.options[key] === value);
          const pool = matches.some(orderable) ? matches.filter(orderable) : matches;
          const score = (v: ProductVariant) => keys.filter((k) => v.options[k] === selected.options[k]).length;
          return pool.reduce<ProductVariant | undefined>((best, v) => (!best || score(v) > score(best) ? v : best), undefined);
        };

        return (
          <div key={key} role="group" aria-label={labelFor(key)}>
            <p className="mb-3 text-sm">
              <span className="text-muted-foreground">{labelFor(key)}</span> {selected.options[key]}
            </p>
            <div className="flex flex-wrap gap-2.5">
              {values.map((value) => {
                const target = candidateFor(value);
                const out = !target || !orderable(target);
                const active = selected.options[key] === value;
                const hex = key === "color" || key === "colour" ? swatchColor(value) : undefined;
                const name = !target ? `${value}, not available` : out ? `${value}, sold out` : value;

                return (
                  <button
                    key={value}
                    type="button"
                    disabled={out}
                    aria-pressed={active}
                    aria-label={name}
                    title={name}
                    onClick={() => target && onSelect(target)}
                    className={
                      hex
                        ? `relative h-11 w-11 border p-1 transition-colors disabled:cursor-not-allowed ${
                            active ? "border-foreground" : "border-border hover:border-foreground"
                          }`
                        : `h-11 min-w-11 border px-3.5 text-sm transition-colors disabled:cursor-not-allowed disabled:text-muted-foreground disabled:line-through ${
                            active
                              ? "border-foreground bg-foreground text-background disabled:text-background"
                              : "border-border hover:border-foreground disabled:hover:border-border"
                          }`
                    }
                  >
                    {hex ? (
                      <>
                        <span className="block h-full w-full border border-black/10" style={{ backgroundColor: hex }} />
                        {out && (
                          <span className="absolute inset-0 bg-[linear-gradient(to_top_right,transparent_48%,#fff_48%,#6b6b6b_49%,#6b6b6b_51%,#fff_52%,transparent_52%)]" />
                        )}
                      </>
                    ) : (
                      value
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
