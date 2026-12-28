"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { SafeImage } from "@/components/ui/safe-image";
import { createReview, getProductReviews } from "@/lib/api/reviews";

function Stars({ value, size = "text-base" }: { value: number; size?: string }) {
  return (
    <span aria-label={`${value} out of 5 stars`} className={`${size} leading-none tracking-wider`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= Math.round(value) ? "text-foreground" : "text-border"}>
          ★
        </span>
      ))}
    </span>
  );
}

function formatDate(iso?: string) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function ProductReviews({ productId }: { productId: string }) {
  const { data: reviews = [], isLoading, isError } = useQuery({
    queryKey: ["reviews", productId],
    queryFn: () => getProductReviews(productId),
    staleTime: 60_000,
  });

  const average = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  return (
    <section id="reviews" className="mx-auto max-w-[1400px] px-4 pb-16 md:px-6 md:pb-24">
      <div className="border-t border-border pt-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-serif text-2xl font-normal md:text-3xl">Customer reviews</h2>
          {reviews.length > 0 && (
            <p className="flex items-center gap-3 text-sm">
              <Stars value={average} />
              <span className="text-muted-foreground">
                {average.toFixed(1)} from {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
              </span>
            </p>
          )}
        </div>

        <div className="grid gap-12 md:grid-cols-[1fr_380px]">
          <div>
            {isLoading ? (
              <div className="space-y-6">
                {[0, 1].map((i) => (
                  <div key={i} className="h-20 animate-pulse bg-muted" />
                ))}
              </div>
            ) : isError ? (
              <p className="text-sm text-muted-foreground">Reviews didn&apos;t load. Refresh the page to try again.</p>
            ) : reviews.length === 0 ? (
              <p className="text-sm text-muted-foreground">No reviews yet. Be the first to write one.</p>
            ) : (
              <ul className="divide-y divide-border">
                {reviews.map((r) => (
                  <li key={r.id} className="py-6 first:pt-0">
                    <div className="flex items-center justify-between gap-4">
                      <Stars value={r.rating} size="text-sm" />
                      {formatDate(r.createdAt) && (
                        <span className="text-xs text-muted-foreground">{formatDate(r.createdAt)}</span>
                      )}
                    </div>
                    <p className="mt-2 break-words text-sm font-medium">{r.reviewerName}</p>
                    {r.comment && (
                      <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-foreground/80">
                        {r.comment}
                      </p>
                    )}
                    {r.images.length > 0 && (
                      <ul className="mt-4 flex gap-2">
                        {r.images.map((src, i) => (
                          <li key={src}>
                            <a
                              href={src}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="relative block h-24 w-20 bg-muted"
                            >
                              <SafeImage
                                src={src}
                                alt={`Photo ${i + 1} from ${r.reviewerName}`}
                                sizes="80px"
                                className="object-cover"
                              />
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <ReviewForm productId={productId} />
        </div>
      </div>
    </section>
  );
}

function ReviewForm({ productId }: { productId: string }) {
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [sent, setSent] = useState(false);

  const submit = useMutation({
    mutationFn: () => createReview(productId, { reviewerName: name, rating, comment }),
    onSuccess: () => {
      setSent(true);
      setName("");
      setRating(0);
      setComment("");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "We couldn't send your review."),
  });

  const canSend = name.trim().length > 0 && rating >= 1 && !submit.isPending;

  if (sent) {
    return (
      <div className="h-fit border border-border p-6 text-sm">
        <p className="font-medium">Thank you for your review.</p>
        <p className="mt-2 leading-relaxed text-muted-foreground">
          It will appear here once our team has approved it.
        </p>
        <button
          onClick={() => setSent(false)}
          className="mt-4 text-xs underline underline-offset-4"
        >
          Write another
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (canSend) submit.mutate();
      }}
      className="h-fit space-y-5 border border-border p-6"
    >
      <h3 className="text-sm font-medium">Write a review</h3>

      <div>
        <p className="mb-2 text-xs text-muted-foreground">Your rating</p>
        <div className="flex gap-1" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
              onClick={() => setRating(n)}
              className={`h-10 w-10 text-2xl leading-none transition-colors ${
                n <= rating ? "text-foreground" : "text-border hover:text-muted-foreground"
              }`}
            >
              ★
            </button>
          ))}
        </div>
      </div>

      <label className="block">
        <span className="mb-2 block text-xs text-muted-foreground">Your name</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={80}
          className="w-full border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-foreground"
        />
      </label>

      <label className="block">
        <span className="mb-2 block text-xs text-muted-foreground">Your review (optional)</span>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={4}
          maxLength={1000}
          className="w-full resize-none border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-foreground"
        />
      </label>

      <button
        type="submit"
        disabled={!canSend}
        className="w-full bg-foreground py-3.5 text-sm font-medium text-background transition-colors hover:bg-foreground/90 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {submit.isPending ? "Sending…" : "Submit review"}
      </button>
      <p className="text-xs text-muted-foreground">Reviews are checked by our team before they appear.</p>
    </form>
  );
}