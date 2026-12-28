import type { Metadata } from "next";
import { InfoPage, Todo } from "@/components/info/info-page";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy policy" };

export default function Page() {
  return (
    <InfoPage title="Privacy policy">
      <p>When you place an order we collect your name, mobile number, delivery address and, optionally, your email. We use them only to confirm, deliver and support your order.</p>
      <p>We do not collect card or payment details on this site.</p>
      <p>Questions about your data: <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-4">{CONTACT_EMAIL}</a></p>
      <p><Todo>Have the owner review this policy before launch.</Todo></p>
    </InfoPage>
  );
}
