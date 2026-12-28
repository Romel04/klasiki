export interface ProductImage {
  url: string;
  sortOrder: number;
  // The colour variant this photo belongs to. null = a general product photo.
  variantId: string | null;
}

export interface ProductVariant {
  id: string;
  // Full name shown in the cart, e.g. "Black / L".
  label: string;
  // What the customer picks from, colour first: { color: "Black", size: "L" }.
  options: Record<string, string>;
  stock: number;
  price?: number;
  discountPrice?: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  categoryId: string;
  categoryName?: string;
  isFeatured: boolean;
  isBestSelling: boolean;
  isNewArrival: boolean;
  // Orderable at zero stock. Set per product in the admin (not per colour).
  isPreorder: boolean;
  stockQty: number;
  // Undefined when the API doesn't say; only `false` means hidden.
  isActive?: boolean;
  // Empty on the list endpoint; filled on GET /products/{id}.
  images: ProductImage[];
  // Only variants that are switched on in the admin.
  variants: ProductVariant[];
  // Sold as a set (backend unit "set"): its bundled products are what's inside.
  isSet: boolean;
  // Products the admin paired with this one (detail endpoint only).
  bundleIds: string[];
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Confirmed from Swagger: these are the only params GET /products accepts.
export interface ProductQuery {
  page?: number;
  limit?: number;
  category_id?: string;
  search?: string;
  is_featured?: boolean;
  is_best_selling?: boolean;
  is_new_arrival?: boolean;
  is_active?: boolean;
}