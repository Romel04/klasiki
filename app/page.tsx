import { Hero } from "@/components/home/hero";
import { TrustStrip } from "@/components/home/trust-strip";
import { CategoryTiles } from "@/components/home/category-tiles";
import { FeaturedProducts, type RailTab } from "@/components/home/featured-products";
import { BrandStatement } from "@/components/home/brand-statement";
import { RetryButton } from "@/components/home/retry-button";
import { getHomeData } from "@/lib/server/data";

export default async function HomePage() {
  const data = await getHomeData().catch(() => null);

  const topLevel = data?.categories.filter((c) => !c.parentId) ?? [];
  // Until the admin flags products as featured, fall back to the latest ones.
  const trending = data && data.featured.length > 0 ? data.featured : (data?.latest ?? []);

  const tabs: RailTab[] = [
    { key: "trending", label: "Trending", href: "/shop?f=featured", products: trending },
    { key: "best", label: "Best sellers", href: "/shop?f=best", products: data?.bestSelling ?? [] },
    { key: "new", label: "New arrivals", href: "/shop?f=new", products: data?.arrivals ?? [] },
  ];

  return (
    <>
      <Hero />
      <TrustStrip />
      {!data && (
        <div className="px-4 py-16 text-center md:px-6">
          <p className="text-sm text-muted-foreground">
            We couldn&apos;t load the collection just now. Please try again in a moment.
          </p>
          <RetryButton />
        </div>
      )}
      <CategoryTiles categories={topLevel} />
      <FeaturedProducts tabs={tabs} />
      <BrandStatement />
    </>
  );
}
