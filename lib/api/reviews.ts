import type { Review } from "@/types/review";
import { apiJson, errorMessage, sendRequest } from "./http";

// The Swagger doc doesn't show the response row, so this reads the likely
// snake_case names and also accepts camelCase. If a field ever looks empty,
// check one raw row from GET /products/{id}/reviews.
interface ApiReview {
  id: number | string;
  reviewer_name?: string;
  reviewerName?: string;
  rating: number | string;
  comment?: string | null;
  created_at?: string;
  createdAt?: string;
  images?: { image_url?: string | null }[];
}

function fromApi(r: ApiReview): Review {
  return {
    id: String(r.id),
    reviewerName: r.reviewer_name ?? r.reviewerName ?? "Anonymous",
    rating: Math.min(5, Math.max(1, Number(r.rating) || 0)),
    comment: r.comment?.trim() || undefined,
    createdAt: r.created_at ?? r.createdAt,
    images: (r.images ?? []).flatMap((i) => (i.image_url ? [i.image_url] : [])),
  };
}

// GET /products/{id}/reviews — approved reviews only (public).
export async function getProductReviews(productId: string): Promise<Review[]> {
  const data = await apiJson<ApiReview[]>(
    `/products/${productId}/reviews`,
    {},
    "Failed to fetch reviews",
  );
  return (Array.isArray(data) ? data : []).map(fromApi);
}

export interface NewReview {
  reviewerName: string;
  rating: number;
  comment?: string;
}

// POST /products/{id}/reviews — the review is held until an admin approves it.
export async function createReview(productId: string, v: NewReview): Promise<void> {
  const res = await sendRequest(`/products/${productId}/reviews`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      reviewer_name: v.reviewerName.trim(),
      rating: v.rating,
      comment: v.comment?.trim() || undefined,
    }),
  });
  if (!res.ok) throw new Error(await errorMessage(res, "We couldn't send your review. Please try again."));
}