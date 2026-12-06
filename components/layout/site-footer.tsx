import Link from "next/link";
import Image from "next/image";
import { getFooterCategories } from "@/lib/server/data";
import { HugeiconsIcon } from "@hugeicons/react";
import { Facebook01Icon, InstagramIcon, WhatsappIcon } from "@hugeicons/core-free-icons";
import { categoryPath } from "@/lib/slug";
import { CONTACT_EMAIL, CONTACT_PHONE_DISPLAY, CONTACT_PHONE_TEL, WHATSAPP_NUMBER } from "@/lib/site";

// Set these in .env / Vercel. Each icon stays hidden until its link exists
// (WhatsApp always shows: it falls back to the contact number).
const FACEBOOK_URL = process.env.NEXT_PUBLIC_FACEBOOK_URL;
const INSTAGRAM_URL = process.env.NEXT_PUBLIC_INSTAGRAM_URL;

const HELP_LINKS = [
  { href: "/track-order", label: "Track order" },
  { href: "/shipping", label: "Shipping & delivery" },
  { href: "/exchange-return", label: "Exchange & returns" },
];

const COMPANY_LINKS = [
  { href: "/about", label: "About Klasiki" },
  { href: "/terms", label: "Terms & conditions" },
  { href: "/privacy", label: "Privacy policy" },
];

export async function SiteFooter() {
  const top = await getFooterCategories().catch(() => []);

  return (
    <footer className="bg-foreground text-white">
      <div className="mx-auto max-w-[1600px] px-6 py-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-12 md:gap-12">
          <div className="col-span-2 md:col-span-4">
            <Image
              src="/logo-white.png"
              alt="Klasiki"
              width={1410}
              height={385}
              className="h-12 w-auto"
            />
            <div className="mt-5 space-y-1.5">
              <a
                href={`tel:${CONTACT_PHONE_TEL}`}
                className="block text-base font-semibold text-white hover:underline underline-offset-4"
              >
                {CONTACT_PHONE_DISPLAY}
              </a>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="block break-all text-base font-semibold text-white hover:underline underline-offset-4"
              >
                {CONTACT_EMAIL}
              </a>
            </div>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/60">
              Handcrafted leather bags. Quiet luxury, made with care.
            </p>
            <ul className="mt-6 flex items-center gap-3">
              {INSTAGRAM_URL && (
                <SocialLink href={INSTAGRAM_URL} label="Klasiki on Instagram">
                  <HugeiconsIcon icon={InstagramIcon} size={20} strokeWidth={1.5} />
                </SocialLink>
              )}
              {FACEBOOK_URL && (
                <SocialLink href={FACEBOOK_URL} label="Klasiki on Facebook">
                  <HugeiconsIcon icon={Facebook01Icon} size={20} strokeWidth={1.5} />
                </SocialLink>
              )}
              <SocialLink href={`https://wa.me/${WHATSAPP_NUMBER}`} label="Chat with Klasiki on WhatsApp">
                <HugeiconsIcon icon={WhatsappIcon} size={20} strokeWidth={1.5} />
              </SocialLink>
            </ul>
          </div>

          <FooterColumn title="Shop" className="md:col-span-3">
            {top.map((c) => (
              <FooterLink key={c.id} href={categoryPath(c)}>
                {c.name}
              </FooterLink>
            ))}
            <FooterLink href="/shop">All products</FooterLink>
          </FooterColumn>

          <FooterColumn title="Help" className="md:col-span-3">
            {HELP_LINKS.map((l) => (
              <FooterLink key={l.href} href={l.href}>
                {l.label}
              </FooterLink>
            ))}
          </FooterColumn>

          <FooterColumn title="Company" className="md:col-span-2">
            {COMPANY_LINKS.map((l) => (
              <FooterLink key={l.href} href={l.href}>
                {l.label}
              </FooterLink>
            ))}
          </FooterColumn>

        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-white/15 pt-6 text-xs text-white/50 md:flex-row md:items-center md:justify-between">
          <p>
            © <Year /> Klasiki. All rights reserved.
          </p>
          <p className="uppercase tracking-[0.18em]">
            <span className="whitespace-nowrap">Cash on delivery</span>
            {" · "}
            <span className="whitespace-nowrap">Confirmation via bKash</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <h4 className="mb-5 text-[11px] uppercase tracking-[0.18em] text-white/50">
        {title}
      </h4>
      <ul className="space-y-3 text-sm">{children}</ul>
    </div>
  );
}

function SocialLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <li>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        className="grid h-10 w-10 cursor-pointer place-items-center border border-white/30 text-white transition-colors hover:bg-white hover:text-foreground"
      >
        {children}
      </a>
    </li>
  );
}

function FooterLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        className="text-white/80 hover:text-white hover:underline underline-offset-4"
      >
        {children}
      </Link>
    </li>
  );
}

// new Date() must be cached/deferred under Cache Components.
async function Year() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}
