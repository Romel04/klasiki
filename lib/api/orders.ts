import type { CartLine } from "@/lib/cart/cart-store";
import type { CheckoutValues } from "@/lib/validators/checkout";
import { normalizePhone } from "@/lib/phone";
import { CONTACT_PHONE_DISPLAY } from "@/lib/site";
import { errorMessage, OFFLINE_MESSAGE, sendRequest } from "./http";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// The order was sent but no answer came back, so it may already be saved.
// Saying "try again" here would lead to duplicate orders.
const UNKNOWN_RESULT = `We lost the connection before getting a reply, so your order may have gone through. Please call us on ${CONTACT_PHONE_DISPLAY} before ordering again.`;

// ---------------------------------------------------------------- create ---

export interface PlacedOrder {
  orderNumber: string;
  subtotal: number;
  deliveryCharge: number;
  total: number;
}

export async function createOrder(values: CheckoutValues, lines: CartLine[]): Promise<PlacedOrder> {
  // The admin parses a "Source: X" prefix out of special_notes — keep that convention.
  const notes = values.specialNotes?.trim();
  const payload = {
    customer_name: values.customerName,
    customer_phone: normalizePhone(values.customerPhone),
    customer_email: values.customerEmail || undefined,
    shipping_district_id: Number(values.districtId),
    shipping_thana_id: values.thanaId ? Number(values.thanaId) : undefined,
    shipping_address: values.shippingAddress,
    special_notes: notes ? `Source: Website — ${notes}` : "Source: Website",
    items: lines.map((l) => ({
      product_id: Number(l.productId),
      // Products without variants use a synthetic "base-…" id in the cart.
      product_variant_id: l.variantId.startsWith("base-") ? undefined : Number(l.variantId),
      quantity: l.quantity,
    })),
  };

  // Certainly offline: nothing is sent, so trying again is safe.
  if (!navigator.onLine) throw new Error(OFFLINE_MESSAGE);

  let res: Response;
  try {
    res = await fetch(`${API_URL}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(UNKNOWN_RESULT);
  }
  // 502-504 come from the host in front of the backend, not from the backend.
  if (res.status >= 502 && res.status <= 504) throw new Error(UNKNOWN_RESULT);
  if (!res.ok) throw new Error(await errorMessage(res, "We couldn't place your order. Please try again."));

  const json = await res.json().catch(() => null);
  const o = json?.data;
  if (!o) throw new Error(UNKNOWN_RESULT);
  return {
    orderNumber: String(o.order_number),
    subtotal: Number(o.subtotal),
    deliveryCharge: Number(o.delivery_charge),
    total: Number(o.total),
  };
}

// ----------------------------------------------------------------- track ---

export interface TrackedOrder {
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
  items: { name: string; quantity: number; total: number }[];
  history: { status: string; note: string | null; createdAt: string }[];
}

export const NOT_FOUND = "NOT_FOUND";

export async function trackOrder(orderNumber: string, phone: string): Promise<TrackedOrder> {
  const lookup = (customer_phone: string) =>
    sendRequest(`/orders/track?${new URLSearchParams({ order_number: orderNumber.trim(), customer_phone })}`);

  const short = normalizePhone(phone);
  let res = await lookup(short);
  // Orders placed before numbers were normalised may be saved with the prefix.
  for (const prefix of ["+88", "88"]) {
    if (res.status !== 404 || !short.startsWith("01")) break;
    res = await lookup(prefix + short);
  }
  if (res.status === 404) throw new Error(NOT_FOUND);
  if (!res.ok) throw new Error(await errorMessage(res, "We couldn't look up that order. Please try again."));

  const o = (await res.json()).data;
  return {
    orderNumber: String(o.order_number),
    status: o.status,
    total: Number(o.total),
    createdAt: o.created_at,
    items: (o.items ?? []).map((i: { product_name: string; quantity: number; total_price: string }) => ({
      name: i.product_name,
      quantity: i.quantity,
      total: Number(i.total_price),
    })),
    history: (o.statusHistory ?? [])
      .map((h: { status: string; note: string | null; created_at: string }) => ({
        status: h.status,
        note: h.note,
        createdAt: h.created_at,
      }))
      .sort((a: { createdAt: string }, b: { createdAt: string }) => a.createdAt.localeCompare(b.createdAt)),
  };
}
