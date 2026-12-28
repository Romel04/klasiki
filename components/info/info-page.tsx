import { CONTACT_EMAIL, CONTACT_PHONE_DISPLAY, CONTACT_PHONE_TEL, WHATSAPP_NUMBER } from "@/lib/site";

const link = "font-medium text-foreground underline underline-offset-4 hover:no-underline";

export function ContactLinks() {
  return (
    <ul className="space-y-3">
      <li>
        Phone: <a href={`tel:${CONTACT_PHONE_TEL}`} className={link}>{CONTACT_PHONE_DISPLAY}</a>
      </li>
      <li>
        WhatsApp:{" "}
        <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer" className={link}>
          Start a chat
        </a>
      </li>
      <li>
        Email: <a href={`mailto:${CONTACT_EMAIL}`} className={link}>{CONTACT_EMAIL}</a>
      </li>
    </ul>
  );
}

export function InfoPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-2xl px-6 py-16 md:py-24">
      <h1 className="mb-8 font-serif text-3xl font-normal leading-tight md:text-4xl">{title}</h1>
      <div className="space-y-5 leading-relaxed text-foreground/80">{children}</div>
    </div>
  );
}

// Placeholder chip. Visible in development so nothing is forgotten, but never
// rendered in production, so customers can't see an unfinished page.
// Search the repo for "<Todo" before launch and fill every one in.
export function Todo({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV === "production") return null;
  return <span className="bg-muted px-1.5 py-0.5 text-xs text-foreground">[TODO: {children}]</span>;
}
