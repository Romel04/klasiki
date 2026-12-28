"use client";

import Link from "next/link";
import { SafeImage } from "@/components/ui/safe-image";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { checkoutSchema, LIMITS, type CheckoutValues } from "@/lib/validators/checkout";
import { createOrder } from "@/lib/api/orders";
import { useDistricts, useThanas } from "@/lib/hooks/use-locations";
import { useCartLines, useCartSavings, useCartStore, useCartSubtotal } from "@/lib/cart/cart-store";
import { useCartHydrated } from "@/lib/cart/use-cart-hydrated";
import { useCartRevalidation } from "@/lib/cart/use-cart-revalidation";
import { formatPrice } from "@/lib/format";
import { NO_PHOTO } from "@/lib/product-utils";
import { saveLastOrder } from "@/lib/last-order";
import { PAYMENT_NOTE } from "@/lib/site";

const field =
  "w-full border border-border bg-background px-3 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground disabled:opacity-50";

export default function CheckoutPage() {
  const router = useRouter();
  const hydrated = useCartHydrated();
  const lines = useCartLines();
  const subtotal = useCartSubtotal();
  const savings = useCartSavings();
  const clear = useCartStore((s) => s.clear);
  // Re-check prices/stock against the live products before the customer pays.
  const { checking } = useCartRevalidation(hydrated);
  const hasPreorder = lines.some((l) => l.isPreorder);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      shippingAddress: "",
      districtId: "",
      thanaId: "",
      specialNotes: "",
    },
  });

  const districtId = useWatch({ control, name: "districtId" });
  const { data: districts, isError: districtsFailed, isFetching: districtsLoading, refetch } = useDistricts();
  const { data: thanas } = useThanas(districtId);
  const delivery = districts?.find((d) => d.id === districtId)?.deliveryCharge;

  // Blocks a second submit that lands before the button is disabled.
  const sending = useRef(false);

  const place = useMutation({
    mutationFn: (values: CheckoutValues) => createOrder(values, lines),
    onSuccess: (order, values) => {
      saveLastOrder({
        ...order,
        name: values.customerName,
        phone: values.customerPhone,
        items: lines.map((l) => ({ name: l.name, color: l.color, quantity: l.quantity })),
      });
      clear();
      router.push("/order-confirmation");
    },
    onError: () => {
      sending.current = false;
    },
  });

  function submitOrder(values: CheckoutValues) {
    if (sending.current) return;
    sending.current = true;
    place.mutate(values);
  }

  // Orders can take a while on a cold backend. Warn before the tab is closed
  // mid-request so a customer doesn't leave and then place the order twice.
  useEffect(() => {
    if (!place.isPending) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [place.isPending]);

  if (!hydrated) return <div className="mx-auto max-w-5xl px-6 py-20 text-sm text-muted-foreground">Loading…</div>;

  // After success the cart is cleared before navigating — don't flash "empty".
  if (place.isSuccess) return null;

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-md px-6 py-24 text-center">
        <p className="text-sm text-muted-foreground">Your cart is empty.</p>
        <Link
          href="/shop"
          className="mt-6 inline-block border border-foreground px-7 py-3.5 text-sm hover:bg-foreground hover:text-background transition-colors"
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-6 md:py-14">
      <h1 className="mb-10 font-serif text-3xl font-normal leading-tight md:text-4xl">Checkout</h1>

      <form onSubmit={(e) => void handleSubmit(submitOrder)(e)} className="grid gap-12 md:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Full name" error={errors.customerName?.message}>
              <input className={field} maxLength={LIMITS.name} autoComplete="name" {...register("customerName")} />
            </Field>
            <Field label="Mobile number" error={errors.customerPhone?.message}>
              <input className={field} inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" {...register("customerPhone")} />
            </Field>
          </div>

          <Field label="Email (optional)" error={errors.customerEmail?.message}>
            <input className={field} type="email" maxLength={LIMITS.email} autoComplete="email" {...register("customerEmail")} />
          </Field>

          <Field label="Delivery address" error={errors.shippingAddress?.message}>
            <textarea className={field} rows={3} maxLength={LIMITS.address} placeholder="House, road, area, thana" {...register("shippingAddress")} />
          </Field>

          <div className="grid gap-5 md:grid-cols-2">
            <Field label="District" error={errors.districtId?.message}>
              <select
                className={field}
                {...register("districtId", { onChange: () => setValue("thanaId", "") })}
              >
                <option value="">{districtsLoading && !districts ? "Loading districts…" : "Select district"}</option>
                {districts?.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </Field>
            {/* Most districts have no thanas set up yet; an empty list helps nobody. */}
            {thanas && thanas.length > 0 && (
              <Field label="Thana (optional)">
                <select className={field} {...register("thanaId")}>
                  <option value="">Select thana</option>
                  {thanas.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </Field>
            )}
          </div>
          {districtsFailed && !districts && (
            <div role="alert" className="flex flex-wrap items-center gap-x-4 gap-y-2 border border-destructive px-4 py-3 text-sm">
              <p>The district list didn&apos;t load, so we can&apos;t work out delivery yet.</p>
              <button
                type="button"
                onClick={() => refetch()}
                disabled={districtsLoading}
                className="font-medium underline underline-offset-4 disabled:opacity-50"
              >
                {districtsLoading ? "Loading…" : "Load districts again"}
              </button>
            </div>
          )}

          <Field label="Order notes (optional)">
            <textarea className={field} rows={2} maxLength={LIMITS.notes} placeholder="Anything we should know?" {...register("specialNotes")} />
          </Field>
        </div>

        <aside className="h-fit border border-border p-6 md:sticky md:top-32">
          <h2 className="mb-5 text-sm">Order summary</h2>
          <ul className="divide-y divide-border">
            {lines.map((l) => (
              <li key={l.variantId} className="flex gap-3 py-4 first:pt-0">
                <div className="relative h-20 w-16 shrink-0 bg-muted">
                  <SafeImage src={l.image ?? NO_PHOTO} alt={l.name} sizes="64px" className="object-cover" />
                </div>
                <div className="flex-1 text-sm">
                  <p className="font-medium">{l.name}</p>
                  <p className="text-muted-foreground">
                    {[l.color, `Qty ${l.quantity}`, l.isPreorder && "Pre-order"].filter(Boolean).join(", ")}
                  </p>
                </div>
                <p className="text-right text-sm">
                  {l.originalPrice !== undefined && l.originalPrice > l.unitPrice ? (
                    <>
                      <span className="font-medium text-sale">{formatPrice(l.unitPrice * l.quantity)}</span>
                      <span className="block text-muted-foreground line-through">
                        {formatPrice(l.originalPrice * l.quantity)}
                      </span>
                    </>
                  ) : (
                    formatPrice(l.unitPrice * l.quantity)
                  )}
                </p>
              </li>
            ))}
          </ul>

          <dl className="mt-5 space-y-2 border-t border-border pt-5 text-sm">
            <Row label="Subtotal" value={formatPrice(subtotal)} />
            <Row label="Delivery" value={delivery === undefined ? "Select district" : formatPrice(delivery)} />
            <div className="flex items-center justify-between border-t border-border pt-3 text-base font-medium">
              <dt>Total</dt>
              <dd>{formatPrice(subtotal + (delivery ?? 0))}</dd>
            </div>
          </dl>
          {savings > 0 && (
            <p className="mt-3 flex items-center justify-between border border-sale/30 bg-sale/5 px-3 py-2 text-sm font-medium text-sale">
              <span>You are saving</span>
              <span>{formatPrice(savings)}</span>
            </p>
          )}
          {hasPreorder && (
            <p className="mt-3 border border-border px-3 py-2 text-xs leading-relaxed">
              Your order includes pre-order items. They ship once back in stock, so delivery may take longer.
            </p>
          )}
          <p className="mt-2 text-xs text-muted-foreground">
            {PAYMENT_NOTE}
          </p>

          {/* Stays on the page: a toast could vanish before "call us first" is read. */}
          {place.isError && (
            <p role="alert" className="mt-5 border border-destructive px-4 py-3 text-sm leading-relaxed">
              {place.error.message}
            </p>
          )}

          <button
            type="submit"
            disabled={place.isPending || checking}
            className="mt-6 w-full bg-foreground py-4 text-sm font-medium text-background transition-colors hover:bg-foreground/90 disabled:opacity-60"
          >
            {place.isPending ? "Placing order…" : checking ? "Checking availability…" : "Place order"}
          </button>
          {place.isPending && (
            <p className="mt-3 text-xs text-muted-foreground" role="status">
              Please keep this page open. This can take up to a minute the first time. Don&apos;t press the
              button again.
            </p>
          )}
        </aside>
      </form>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm">{label}</span>
      {children}
      {error && <span className="block text-xs text-destructive">{error}</span>}
    </label>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
