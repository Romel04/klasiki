import Link from "next/link";
import { WHATSAPP_NUMBER } from "@/lib/site";

export function BrandStatement() {
  return (
    <section className="border-t border-border">
      <div className="mx-auto grid max-w-[1600px] gap-8 px-4 py-16 md:grid-cols-[3fr_2fr] md:items-end md:gap-20 md:px-6 md:py-28">
        <h2 className="text-balance font-serif text-4xl leading-[1.1] md:text-6xl">Made to last for years.</h2>
        <div className="max-w-md">
          <p className="leading-relaxed text-foreground/80">
            Simple lines, honest materials, and craft you can feel in the details. Every Klasiki piece is
            finished by hand.
          </p>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium">
            <Link href="/about" className="underline underline-offset-4 hover:no-underline">
              Read our story
            </Link>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:no-underline"
            >
              Ask us on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
