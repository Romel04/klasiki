import type { Metadata } from "next";
import { ContactLinks, InfoPage, Todo } from "@/components/info/info-page";

export const metadata: Metadata = { title: "Exchange & returns" };

export default function Page() {
  return (
    <InfoPage title="Exchange & returns">
      <p>Our written policy isn&apos;t published yet. To ask about an exchange or return, contact us with your order number.</p>
      <ContactLinks />
      <p><Todo>Write the real exchange / return policy: time window, condition of the item, who pays delivery, how to request one.</Todo></p>
    </InfoPage>
  );
}
