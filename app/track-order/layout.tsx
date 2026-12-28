import type { Metadata } from "next";

// The page is a client component, which can't export metadata itself.
export const metadata: Metadata = { title: "Track your order", robots: { index: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
