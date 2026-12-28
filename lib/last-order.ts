import type { PlacedOrder } from "@/lib/api/orders";

export interface LastOrder extends PlacedOrder {
  name: string;
  phone: string;
  items: { name: string; color: string; quantity: number }[];
}

const KEY = "klasiki_last_order";

// Some browsers block sessionStorage (strict privacy settings). The order is
// already placed by then, so keep a copy in memory for the confirmation page
// instead of failing.
let memory: string | null = null;

export function saveLastOrder(order: LastOrder) {
  memory = JSON.stringify(order);
  try {
    sessionStorage.setItem(KEY, memory);
  } catch {}
}

export function readLastOrder(): string | null {
  if (memory) return memory;
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}
