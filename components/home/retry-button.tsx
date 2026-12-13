"use client";

import { useRouter } from "next/navigation";

export function RetryButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => router.refresh()}
      className="mt-4 border border-foreground px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] transition-colors hover:bg-foreground hover:text-background"
    >
      Try again
    </button>
  );
}
