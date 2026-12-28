import type { Metadata } from "next";
import { ContactLinks, InfoPage, Todo } from "@/components/info/info-page";

export const metadata: Metadata = { title: "Terms & conditions" };

export default function Page() {
  return (
    <InfoPage title="Terms & conditions">
      <p>Our written terms aren&apos;t published yet. If you have a question before you order, contact us.</p>
      <ContactLinks />
      <p><Todo>Terms need to be written and reviewed by the Klasiki owner (ordering, pricing, cancellations, delivery, returns).</Todo></p>
    </InfoPage>
  );
}
