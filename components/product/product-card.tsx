import Link from "next/link";
import type { Product } from "@/types/product";
import { cardImages, cardPrice, productAvailability } from "@/lib/product-utils";
import { formatPrice } from "@/lib/format";
import { productPath } from "@/lib/slug";
import { CardCarousel } from "./card-carousel";

export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const availability = productAvailability(product);
  const soldOut = availability === "sold_out";
  const preorder = availability === "preorder";
  const { price, original, from } = cardPrice(product);
  const onSale = price < original;
  const href = productPath(product);
  const images = cardImages(product);

  return (
    <div className="group">
      <CardCarousel images={images} alt={product.name} href={href} priority={priority} dimmed={soldOut}>
        {soldOut && <Tag solid>Sold out</Tag>}
        {preorder && <Tag>Pre-order</Tag>}
        {!soldOut && !preorder && product.isNewArrival && <Tag>New</Tag>}
        {!soldOut && !preorder && onSale && <Tag sale>Sale</Tag>}
      </CardCarousel>

      <Link href={href} className="mt-3 block space-y-1">
        <h3 className="leading-snug">{product.name}</h3>
        <p className="text-sm">
          {from && "From "}
          {onSale ? (
            <>
              <span className="font-medium text-sale">{formatPrice(price)}</span>{" "}
              <span className="text-muted-foreground line-through">{formatPrice(original)}</span>
            </>
          ) : (
            <span className="font-medium">{formatPrice(price)}</span>
          )}
        </p>
      </Link>
    </div>
  );
}

function Tag({ children, sale, solid }: { children: React.ReactNode; sale?: boolean; solid?: boolean }) {
  return (
    <span
      className={`px-2.5 py-1 text-xs font-medium ${
        sale ? "bg-sale text-white" : solid ? "bg-foreground text-background" : "bg-background text-foreground"
      }`}
    >
      {children}
    </span>
  );
}