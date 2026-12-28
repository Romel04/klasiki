import type { Metadata } from "next";
import { InfoPage, Todo } from "@/components/info/info-page";
import { PAYMENT_NOTE } from "@/lib/site";

export const metadata: Metadata = { title: "Shipping & delivery" };

export default function Page() {
  return (
    <InfoPage title="Shipping & delivery">
      <p>We deliver across Bangladesh.</p>
      <p>The delivery charge depends on your district and is shown at checkout before you place your order.</p>
      <p><Todo>Delivery time: estimated days inside Dhaka / outside Dhaka</Todo></p>
      <p>{PAYMENT_NOTE}</p>
      <p>You can follow your order any time on the Track order page.</p>
    </InfoPage>
  );
}
