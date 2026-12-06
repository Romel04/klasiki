import Link from "next/link";
import Image from "next/image";

// ── Banner settings ─────────────────────────────────────────────────────────
// To change the banner, put your photo in the /public folder (for example
// public/hero/hero.jpg) and set HERO_IMAGE to its path WITHOUT "public":
//   const HERO_IMAGE = "/hero/hero.jpg";
// Best results: landscape, about 2400 × 1350 px, JPG or WebP under ~400 KB,
// with the bag in the right half (the headline sits bottom-left).
const HERO_IMAGE = "/samples/hero.svg";

// Which part of the photo stays visible when the banner is cropped (phones
// show a tall, narrow slice). Examples: "center", "70% center", "right center".
const HERO_FOCUS = "center";
// ────────────────────────────────────────────────────────────────────────────

export function Hero() {
  return (
    <section className="relative h-[78vh] min-h-[480px] w-full overflow-hidden bg-foreground">
      <Image
        src={HERO_IMAGE}
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover"
        style={{ objectPosition: HERO_FOCUS }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1600px] px-6 pb-12 text-white md:pb-16">
        {/* <p className="mb-4 text-[11px] uppercase tracking-[0.22em] text-white/70">The collection</p> */}
        <h1 className="max-w-xl font-serif text-4xl font-medium leading-[1.05] md:text-6xl">
          Quiet luxury,
          <br />
          crafted by hand.
        </h1>
        <div className="mt-8 flex gap-3">
          <Link
            href="/shop"
            className="bg-white px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-foreground transition-colors hover:bg-white/85"
          >
            Shop all
          </Link>
          <Link
            href="/shop?new=1"
            className="border border-white px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors hover:bg-white hover:text-foreground"
          >
            New arrivals
          </Link>
        </div>
      </div>
    </section>
  );
}