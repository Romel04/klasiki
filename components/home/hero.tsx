import Link from "next/link";
import { SafeImage } from "@/components/ui/safe-image";
import { Wordmark } from "./wordmark";

// ── Banner settings ─────────────────────────────────────────────────────────
// With no photo the banner is the Klasiki lettering on black. To use a photo,
// put it in the /public folder (for example public/hero/hero.jpg) and set
// HERO_IMAGE to its path WITHOUT "public":
//   const HERO_IMAGE: string | null = "/hero/hero.jpg";
// Best results: landscape, about 2400 × 1350 px, JPG or WebP under ~400 KB.
const HERO_IMAGE: string | null = null;
// ────────────────────────────────────────────────────────────────────────────

export function Hero() {
  return (
    <section className="relative flex w-full flex-col justify-between overflow-hidden bg-foreground text-white md:min-h-[max(520px,calc(100svh-15rem))]">
      {HERO_IMAGE && (
        <>
          <SafeImage src={HERO_IMAGE} alt="" priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-black/45" />
        </>
      )}

      <div className="relative mx-auto w-full max-w-[1400px] px-4 pt-14 md:px-6 md:pt-16">
        <Wordmark className="block h-auto w-full" />
      </div>

      <div className="relative mx-auto flex w-full max-w-[1400px] flex-col gap-8 px-4 pb-10 pt-14 md:flex-row md:items-end md:justify-between md:px-6 md:pb-14">
        <h1 className="font-serif text-3xl leading-[1.15] md:text-5xl">
          Quiet luxury,
          <br />
          crafted by hand.
        </h1>
        <div className="flex gap-3">
          <Link
            href="/shop"
            className="border border-white bg-white px-7 py-3.5 text-sm font-medium text-foreground transition-colors hover:bg-white/85"
          >
            Shop all
          </Link>
          <Link
            href="/shop?f=new"
            className="border border-white px-7 py-3.5 text-sm font-medium transition-colors hover:bg-white hover:text-foreground"
          >
            New arrivals
          </Link>
        </div>
      </div>
    </section>
  );
}
