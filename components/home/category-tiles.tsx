import Link from "next/link";
import Image from "next/image";
import type { Category } from "@/types/category";
import { getCategoryImage } from "@/lib/product-utils";
import { categoryPath } from "@/lib/slug";

// A compact row of up to three tiles (about 40vh on desktop instead of a
// near-full-screen block) so products are only one short scroll away.
// On phones the tiles are a swipe row. Further categories become quiet links.
export function CategoryTiles({ categories }: { categories: Category[] }) {
  if (categories.length === 0) return null;

  const tiles = categories.slice(0, 3);
  const rest = categories.slice(3);
  const single = tiles.length === 1;
  const cols = single ? "md:grid-cols-1" : tiles.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3";

  return (
    <section className="mx-auto max-w-[1600px] px-4 py-14 md:px-6 md:py-20">
      <ul
        className={`-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:gap-4 md:overflow-visible md:px-0 ${cols}`}
      >
        {tiles.map((c) => (
          <li key={c.id} className={`shrink-0 snap-start md:w-auto ${single ? "w-full" : "w-[72%] sm:w-[48%]"}`}>
            <Tile
              category={c}
              className={single ? "aspect-[16/9] md:aspect-[21/9]" : "aspect-[4/5] md:aspect-[4/3]"}
              sizes={single ? "100vw" : `(min-width: 768px) ${Math.round(100 / tiles.length)}vw, 72vw`}
            />
          </li>
        ))}
      </ul>

      {rest.length > 0 && (
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 text-xs uppercase tracking-[0.16em]">
          <span className="text-muted-foreground">Also shop</span>
          {rest.map((c) => (
            <Link key={c.id} href={categoryPath(c)} className="underline underline-offset-4">
              {c.name}
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

function Tile({ category, className, sizes }: { category: Category; className: string; sizes: string }) {
  return (
    <Link href={categoryPath(category)} className={`group relative block overflow-hidden bg-muted ${className}`}>
      <Image
        src={getCategoryImage(category.imageUrl, category.id)}
        alt={category.name}
        fill
        sizes={sizes}
        className="img-zoom object-cover"
      />
      {/* Stronger than before so white text stays readable on light photos. */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 text-white md:p-6">
        <h2 className="font-serif text-2xl font-medium md:text-3xl">{category.name}</h2>
      </div>
    </Link>
  );
}
