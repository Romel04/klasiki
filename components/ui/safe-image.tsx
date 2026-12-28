"use client";

import Image, { type ImageLoaderProps, type ImageProps } from "next/image";
import { useState } from "react";

// Cloudinary resizes and re-encodes on its own CDN (f_auto serves WebP/AVIF
// where the browser supports it), so photos skip the Vercel image optimizer.
// Anything that isn't a Cloudinary upload URL uses Next's default loader.
function cloudinaryLoader({ src, width, quality }: ImageLoaderProps) {
  const transform = `f_auto,c_limit,w_${width},q_${quality ?? "auto"}`;
  return src.replace("/image/upload/", `/image/upload/${transform}/`);
}

const isCloudinary = (src: string) =>
  src.startsWith("https://res.cloudinary.com/") && src.includes("/image/upload/");

// The admin accepts any image link, but Next's optimizer rejects hosts missing
// from next.config.ts. Load those directly instead of breaking the page.
const canOptimize = (src: string) =>
  src.startsWith("/") || isCloudinary(src) || src.startsWith("https://placehold.co/");

type SafeImageProps = Omit<ImageProps, "src" | "alt" | "fill" | "loader" | "onError" | "onLoad" | "ref"> & {
  src: string;
  alt: string;
};

// Fills its positioned parent (like <Image fill>). If the photo fails to load,
// it shows a quiet logo tile instead of a broken-image icon or an empty box.
export function SafeImage({ src, alt, ...rest }: SafeImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  if (failedSrc === src) {
    return (
      <div role="img" aria-label={alt || "Image unavailable"} className="absolute inset-0 grid place-items-center bg-muted">
        <Image src="/logo-black.png" alt="" width={96} height={26} className="h-auto w-24 opacity-25" />
      </div>
    );
  }

  return (
    <>
      {/* Quiet pulsing block behind the photo until it has loaded. The photo
          paints over it, so nothing is hidden if JavaScript is slow to start. */}
      {loadedSrc !== src && <div aria-hidden className="absolute inset-0 animate-pulse bg-muted" />}
      <Image
        {...rest}
        ref={(el) => {
          // A cached photo can finish loading before React attaches onLoad.
          if (el?.complete && el.naturalWidth > 0) setLoadedSrc(src);
        }}
        src={src}
        alt={alt}
        fill
        loader={isCloudinary(src) ? cloudinaryLoader : undefined}
        unoptimized={!canOptimize(src)}
        onLoad={() => setLoadedSrc(src)}
        onError={() => setFailedSrc(src)}
      />
    </>
  );
}