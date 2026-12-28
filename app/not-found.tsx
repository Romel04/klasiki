import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-24 md:py-32">
      <h1 className="font-serif text-3xl leading-tight md:text-4xl">This page isn&apos;t here</h1>
      <p className="mt-4 leading-relaxed text-muted-foreground">
        The product may have been removed, or the link may be mistyped.
      </p>
      <Link
        href="/shop"
        className="mt-8 inline-block bg-foreground px-7 py-3.5 text-sm font-medium text-background transition-colors hover:bg-foreground/85"
      >
        Shop all products
      </Link>
    </div>
  );
}
