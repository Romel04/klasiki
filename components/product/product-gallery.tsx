"use client";

import { useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { SafeImage } from "@/components/ui/safe-image";

const scrollBehavior = (): ScrollBehavior =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";

// Product page photos. Swipe on touch, arrows on desktop hover, thumbnails to
// jump. A native scroll-snap row does the work, same as the cards. The parent
// remounts this (via `key`) when the photo set changes, so a new colour
// always starts on its first photo.
export function ProductGallery({ images, alt }: { images: string[]; alt: string }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const multi = images.length > 1;

  function goTo(i: number) {
    const el = rowRef.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: scrollBehavior() });
  }

  function onScroll() {
    const el = rowRef.current;
    if (!el || el.clientWidth === 0) return;
    setIndex(Math.round(el.scrollLeft / el.clientWidth));
  }

  const arrow =
    "absolute top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center bg-background/90 text-foreground opacity-0 transition-opacity hover:bg-background focus-visible:opacity-100 group-hover:opacity-100 md:flex";

  return (
    // items-start / self-start: the frame keeps its own 4:5 shape. Without
    // them the grid row (or a tall thumbnail strip) stretches the frame and
    // object-cover zooms the photo in to fill it.
    <div className="flex min-w-0 flex-col-reverse gap-3 md:flex-row md:items-start md:self-start">
      {multi && (
        <div role="group" aria-label="Choose a photo" className="flex gap-2 overflow-x-auto md:flex-col md:overflow-visible">
          {images.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show photo ${i + 1} of ${images.length}`}
              aria-current={i === index}
              className={`relative h-20 w-16 shrink-0 border bg-muted transition-colors ${
                i === index ? "border-foreground" : "border-transparent hover:border-border"
              }`}
            >
              <SafeImage src={src} alt="" sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      <div className="group relative aspect-[4/5] flex-1 overflow-hidden bg-muted">
        <div
          ref={rowRef}
          onScroll={multi ? onScroll : undefined}
          role="region"
          aria-label={`${alt} photos`}
          tabIndex={0}
          className="flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((src, i) => (
            <div key={`${src}-${i}`} className="relative h-full w-full shrink-0 snap-center">
              <SafeImage
                src={src}
                alt={i === 0 ? alt : `${alt}, photo ${i + 1}`}
                priority={i === 0}
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>

        {multi && (
          <>
            {index > 0 && (
              <button type="button" aria-label="Previous photo" onClick={() => goTo(index - 1)} className={`${arrow} left-3`}>
                <HugeiconsIcon icon={ArrowLeft01Icon} size={20} strokeWidth={1.5} />
              </button>
            )}
            {index < images.length - 1 && (
              <button type="button" aria-label="Next photo" onClick={() => goTo(index + 1)} className={`${arrow} right-3`}>
                <HugeiconsIcon icon={ArrowRight01Icon} size={20} strokeWidth={1.5} />
              </button>
            )}
            <p
              aria-hidden
              className="pointer-events-none absolute bottom-3 right-3 bg-background/85 px-2 py-1 text-[11px] tabular-nums md:hidden"
            >
              {index + 1} / {images.length}
            </p>
          </>
        )}
      </div>
    </div>
  );
}