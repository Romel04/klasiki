import type { Metadata } from "next";
import { ContactLinks, InfoPage, Todo } from "@/components/info/info-page";

export const metadata: Metadata = { title: "Contact" };

export default function Page() {
  return (
    <InfoPage title="Contact">
      <p>We&apos;re happy to help with orders, delivery and anything about our products.</p>
      <ContactLinks />
      <p><Todo>Add support hours</Todo></p>
    </InfoPage>
  );
}
