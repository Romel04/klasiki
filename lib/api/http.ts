const API_URL = process.env.NEXT_PUBLIC_API_URL;

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export interface ApiEnvelope<T> {
  status: number;
  success: boolean;
  message: string;
  data: T;
  pagination?: { total: number; page: number; limit: number; totalPages: number };
}

// Returns the full envelope (use when you need `pagination`).
export async function apiEnvelope<T>(
  path: string,
  init: RequestInit = {},
  errorMessage = "Request failed",
): Promise<ApiEnvelope<T>> {
  const res = await fetch(`${API_URL}${path}`, init);
  if (!res.ok) throw new ApiError(errorMessage, res.status);
  return res.json();
}

// Returns just `.data`. The storefront is public, so no auth/refresh logic.
export async function apiJson<T>(
  path: string,
  init: RequestInit = {},
  errorMessage = "Request failed",
): Promise<T> {
  return (await apiEnvelope<T>(path, init, errorMessage)).data;
}

export const OFFLINE_MESSAGE = "We couldn't reach the shop. Check your internet connection and try again.";

// For requests a customer starts. fetch() rejects with a raw "Failed to fetch"
// when the connection fails, which means nothing to them.
export async function sendRequest(path: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(`${API_URL}${path}`, init);
  } catch {
    throw new Error(OFFLINE_MESSAGE);
  }
}

// The backend's own reason (e.g. "Not enough stock") when it sends one. Server
// faults (5xx) only say "Internal server error", so those use the fallback.
export async function errorMessage(res: Response, fallback: string): Promise<string> {
  if (res.status >= 500) return fallback;
  const body = await res.json().catch(() => null);
  const message = Array.isArray(body?.message) ? body.message.join(", ") : body?.message;
  return typeof message === "string" && message ? message : fallback;
}
