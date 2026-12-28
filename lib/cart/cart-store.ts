import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartLine {
  productId: string;
  variantId: string;
  name: string;
  // The chosen variant, e.g. "Black / L". Still called `color` so carts saved
  // in customers' browsers keep working. Empty when there is nothing to choose.
  color: string;
  unitPrice: number;
  // Price before discount. Optional: carts saved before this existed don't have it
  // until the checkout re-check fills it in.
  originalPrice?: number;
  quantity: number;
  image?: string;
  // Highest quantity the customer can add (the stock, or the pre-order cap).
  maxStock: number;
  // True when this line is being ordered at zero stock (a pre-order).
  isPreorder?: boolean;
}

// Result of re-checking a cart line against the live product.
export interface CartLineUpdate {
  variantId: string;
  remove?: boolean;
  color?: string;
  unitPrice?: number;
  originalPrice?: number;
  maxStock?: number;
  isPreorder?: boolean;
}

interface CartState {
  lines: CartLine[];
  add: (line: CartLine) => void;
  setQty: (variantId: string, qty: number) => void;
  remove: (variantId: string) => void;
  reconcile: (updates: CartLineUpdate[]) => void;
  clear: () => void;
}

export const CART_STORAGE_KEY = "klasiki_cart";

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (line) =>
        set((s) => {
          const existing = s.lines.find((l) => l.variantId === line.variantId);
          if (!existing) return { lines: [...s.lines, line] };
          return {
            lines: s.lines.map((l) =>
              l.variantId === line.variantId
                ? // The new line carries today's price and stock; only the count adds up.
                  { ...line, quantity: Math.min(l.quantity + line.quantity, line.maxStock) }
                : l,
            ),
          };
        }),
      setQty: (variantId, qty) =>
        set((s) => ({
          lines: s.lines.map((l) =>
            l.variantId === variantId
              ? { ...l, quantity: Math.max(1, Math.min(qty, l.maxStock)) }
              : l,
          ),
        })),
      remove: (variantId) =>
        set((s) => ({ lines: s.lines.filter((l) => l.variantId !== variantId) })),
      // Apply live price/stock to saved lines; drop lines that are gone or sold out.
      reconcile: (updates) =>
        set((s) => {
          const byId = new Map(updates.map((u) => [u.variantId, u]));
          const lines = s.lines
            .filter((l) => !byId.get(l.variantId)?.remove)
            .map((l) => {
              const u = byId.get(l.variantId);
              if (!u) return l;
              const maxStock = u.maxStock ?? l.maxStock;
              return {
                ...l,
                color: u.color ?? l.color,
                unitPrice: u.unitPrice ?? l.unitPrice,
                originalPrice: u.originalPrice ?? l.originalPrice,
                maxStock,
                isPreorder: u.isPreorder ?? l.isPreorder,
                quantity: Math.max(1, Math.min(l.quantity, maxStock)),
              };
            });
          return { lines };
        }),
      clear: () => set({ lines: [] }),
    }),
    {
      name: CART_STORAGE_KEY,
      partialize: (s) => ({ lines: s.lines }),
      // Hydrate manually after mount (see app/providers.tsx) so the server
      // render and first client render match — no hydration mismatch on the badge.
      skipHydration: true,
    },
  ),
);

// Narrow selectors: a component only re-renders when its own slice changes.
export const useCartLines = () => useCartStore((s) => s.lines);
export const useCartCount = () =>
  useCartStore((s) => s.lines.reduce((sum, l) => sum + l.quantity, 0));
// Total discount across the cart (zero when nothing is on sale).
export const useCartSavings = () =>
  useCartStore((s) =>
    s.lines.reduce(
      (sum, l) => sum + Math.max(0, (l.originalPrice ?? l.unitPrice) - l.unitPrice) * l.quantity,
      0,
    ),
  );
export const useCartSubtotal = () =>
  useCartStore((s) => s.lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0));

// Outside React (e.g. after a successful order): useCartStore.getState().clear()
