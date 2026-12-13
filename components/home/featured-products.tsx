"use client";

import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/types/product";
import { ProductCard } from "@/components/product/product-card";

export interface RailTab {
  key: string;
  label: string;
  href: string;
  products: Product[];
}

// One product section with tabs (Trending / Best sellers / New arrivals)
// instead of three stacked grids: the page is shorter, and a product that is
// in several lists is never repeated down the page.
// On phones the products are a swipe row; from md up they are a 4-column grid.
export function FeaturedProducts({ tabs }: { tabs: RailTab[] }) {
  const visible = tabs.filter((t) => t.products.length > 0);
  const [activeKey, setActiveKey] = useState(visible[0]?.key);

  if (visible.length === 0) return null;
  const tab = visible.find((t) => t.key === activeKey) ?? visible[0];

  // A multiple of 4 (max 8) so the desktop grid never leaves an orphan.
  const n = tab.products.length;
  const shown = tab.products.slice(0, n >= 4 ? Math.min(8, n - (n % 4)) : n);

  return (
    <section className="mx-auto max-w-[1600px] px-4 pb-14 md:px-6 md:pb-20">
      <div className="mb-8 flex items-end justify-between gap-4 border-b border-border">
        <div role="tablist" aria-label="Product collections" className="flex gap-6 md:gap-10">
          {visible.map((t) => {
            const active = t.key === tab.key;
            return (
              <button
                key={t.key}
                role="tab"
                id={`rail-tab-${t.key}`}
                aria-selected={active}
                aria-controls="rail-panel"
                onClick={() => setActiveKey(t.key)}
                className={`-mb-px min-h-11 border-b-2 pb-1 font-serif text-xl font-medium transition-colors md:text-3xl ${
                  active
                    ? "border-foreground text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
        <Link
          href={tab.href}
          className="shrink-0 pb-3 text-xs uppercase tracking-[0.16em] underline underline-offset-4"
        >
          View all
        </Link>
      </div>

      <ul
        id="rail-panel"
        role="tabpanel"
        aria-labelledby={`rail-tab-${tab.key}`}
        className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-4 md:gap-x-6 md:gap-y-10 md:overflow-visible md:px-0 md:pb-0"
      >
        {shown.map((p) => (
          <li key={p.id} className="w-[62%] shrink-0 snap-start sm:w-[42%] md:w-auto">
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}
