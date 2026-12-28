export interface Review {
  id: string;
  reviewerName: string;
  rating: number;
  comment?: string;
  createdAt?: string;
  images: string[];
}