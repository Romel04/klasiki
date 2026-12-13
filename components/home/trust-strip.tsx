import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  DeliveryReturn01Icon,
  DeliveryTruck01Icon,
  PackageSearchIcon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons";

// Sits right under the hero: for a cash-on-delivery shop, "pay when it
// arrives" is what a first-time buyer needs to see before anything else.
const ITEMS = [
  { icon: Wallet01Icon, title: "Cash on delivery", text: "Pay when it arrives", href: undefined },
  { icon: DeliveryTruck01Icon, title: "Delivery nationwide", text: "Across Bangladesh", href: undefined },
  { icon: PackageSearchIcon, title: "Order tracking", text: "By order number and phone", href: "/track-order" },
  { icon: DeliveryReturn01Icon, title: "Exchange & returns", text: "Read our policy", href: "/exchange-return" },
];

export function TrustStrip() {
  return (
    <section className="border-b border-border">
      <ul className="mx-auto grid max-w-[1600px] grid-cols-2 gap-x-4 gap-y-5 px-4 py-6 md:grid-cols-4 md:px-6 md:py-8">
        {ITEMS.map((i) => {
          const body = (
            <>
              <HugeiconsIcon icon={i.icon} size={26} strokeWidth={1.5} className="shrink-0" />
              <span>
                <span className="block text-xs font-medium uppercase tracking-[0.14em]">{i.title}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{i.text}</span>
              </span>
            </>
          );
          return (
            <li key={i.title}>
              {i.href ? (
                <Link href={i.href} className="flex items-center gap-3 hover:opacity-70">
                  {body}
                </Link>
              ) : (
                <div className="flex items-center gap-3">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
