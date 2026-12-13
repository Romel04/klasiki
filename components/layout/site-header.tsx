"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Search01Icon,
  ShoppingBag01Icon,
  Menu01Icon,
  ArrowDown01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
} from "@hugeicons/core-free-icons";
import { useCategories } from "@/lib/hooks/use-categories";
import { useCartCount } from "@/lib/cart/cart-store";
import { useCartUi } from "@/lib/cart/cart-ui-store";
import { buildTree } from "@/lib/categories";
import { categoryPath } from "@/lib/slug";
import type { Category } from "@/types/category";
import { CartDrawer } from "./cart-drawer";
import { MobileMenu } from "./mobile-menu";

export function SiteHeader({ initialCategories }: { initialCategories?: Category[] }) {
  const router = useRouter();
  const { data: categories = [] } = useCategories(initialCategories);
  const count = useCartCount();
  const tree = useMemo(() => buildTree(categories), [categories]);

  const [activeId, setActiveId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const cartOpen = useCartUi((s) => s.open);
  const setCartOpen = useCartUi((s) => s.setOpen);
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setActiveId(null);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setActiveId(null);
        setSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <>
      {/* md:-top-8 lets the 32px utility bar scroll away while the logo row and
          category nav stay stuck: the sticky header is 108px, not 140px. */}
      <header ref={headerRef} className="sticky top-0 z-40 bg-background md:-top-8">
        {/* Utility bar */}
        <div className="hidden md:block bg-foreground text-white">
          <div className="mx-auto flex h-8 max-w-[1600px] items-center justify-between px-6 text-[11px] uppercase tracking-[0.18em]">
            <span>Cash on delivery across Bangladesh</span>
            <div className="flex items-center gap-6">
              <Link href="/track-order" className="hover:underline underline-offset-4">
                Track order
              </Link>
              <Link href="/contact" className="hover:underline underline-offset-4">
                Contact
              </Link>
            </div>
          </div>
        </div>

        {/* Logo row */}
        <div className="border-b border-border">
          <div className="mx-auto grid h-16 max-w-[1600px] grid-cols-3 items-center px-4 md:px-6">
            <div className="flex items-center">
              <button
                aria-label="Open menu"
                className="-ml-2.5 flex h-11 w-11 cursor-pointer items-center justify-center md:hidden"
                onClick={() => setMenuOpen(true)}
              >
                <HugeiconsIcon icon={Menu01Icon} size={22} strokeWidth={1.5} />
              </button>
            </div>

            <Link href="/" className="justify-self-center" aria-label="Klasiki home">
              <Image
                src="/logo-black.png"
                alt="Klasiki"
                width={1410}
                height={385}
                priority
                className="h-8 md:h-10 w-auto"
              />
            </Link>

            <div className="flex items-center justify-end gap-4">
              <button
                aria-label="Search"
                aria-expanded={searchOpen}
                onClick={() => setSearchOpen((v) => !v)}
                className={`flex h-11 w-11 cursor-pointer items-center justify-center transition-colors ${searchOpen ? "bg-muted" : "hover:bg-muted"}`}
              >
                <HugeiconsIcon icon={Search01Icon} size={20} strokeWidth={1.5} />
              </button>
              <button
                aria-label="Open cart"
                onClick={() => setCartOpen(true)}
                className="relative flex h-11 w-11 cursor-pointer items-center justify-center transition-colors hover:bg-muted"
              >
                <HugeiconsIcon icon={ShoppingBag01Icon} size={20} strokeWidth={1.5} />
                {count > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center bg-foreground px-1 text-[10px] font-medium text-background">
                    {count}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Category nav (desktop). A category with sub-categories is a button:
            clicking it opens a small dropdown under it (never on hover).
            A category without any is a plain link. */}
        <nav className="hidden md:block border-b border-border" aria-label="Categories">
          <ul className="mx-auto flex h-11 max-w-[1600px] items-center justify-center gap-10 px-6">
            <li className="flex h-full items-center">
              <Link
                href="/shop"
                onClick={() => setActiveId(null)}
                className="text-[12px] font-medium uppercase tracking-[0.16em] hover:underline underline-offset-8"
              >
                All
              </Link>
            </li>
            {tree.map(({ category, children }) => {
              const hasChildren = children.length > 0;
              const isOpen = activeId === category.id;
              const labelClass =
                "text-[12px] font-medium uppercase tracking-[0.16em] hover:underline underline-offset-8";

              if (!hasChildren) {
                return (
                  <li key={category.id} className="flex h-full items-center">
                    <Link href={categoryPath(category)} onClick={() => setActiveId(null)} className={labelClass}>
                      {category.name}
                    </Link>
                  </li>
                );
              }

              return (
                <li key={category.id} className="relative flex h-full items-center">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`submenu-${category.id}`}
                    onClick={() => setActiveId(isOpen ? null : category.id)}
                    className={`flex h-full cursor-pointer items-center gap-1.5 ${labelClass} ${isOpen ? "underline" : ""}`}
                  >
                    {category.name}
                    <HugeiconsIcon
                      icon={ArrowDown01Icon}
                      size={14}
                      strokeWidth={2}
                      className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                    />
                  </button>

                  {isOpen && (
                    <div
                      id={`submenu-${category.id}`}
                      className="anim-search-drop absolute left-1/2 top-full z-50 mt-px w-64 -translate-x-1/2 border border-foreground bg-background"
                    >
                      <ul className="py-2">
                        {children.map((child) => (
                          <li key={child.id}>
                            <Link
                              href={categoryPath(child)}
                              onClick={() => setActiveId(null)}
                              className="block px-5 py-2.5 text-sm text-foreground/80 transition-colors hover:bg-muted hover:text-foreground"
                            >
                              {child.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <Link
                        href={categoryPath(category)}
                        onClick={() => setActiveId(null)}
                        className="flex items-center justify-between border-t border-border px-5 py-3.5 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors hover:bg-muted"
                      >
                        Shop all {category.name}
                        <HugeiconsIcon icon={ArrowRight01Icon} size={14} strokeWidth={2} />
                      </Link>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Search drop-down: dims the page, slides in, and the field has a solid
            black border so it can't be missed. */}
        {searchOpen && (
          <>
            <div
              aria-hidden
              onClick={() => setSearchOpen(false)}
              className="anim-fade-in absolute left-0 right-0 top-full h-[100dvh] bg-foreground/40"
            />
            <div className="anim-search-drop absolute left-0 right-0 top-full border-b border-foreground bg-background">
              <form onSubmit={submitSearch} role="search" className="mx-auto flex max-w-3xl items-center gap-2 px-4 py-6 md:gap-3">
                <label className="flex min-w-0 flex-1 items-center gap-3 border-2 border-foreground bg-background px-4 py-3 focus-within:ring-4 focus-within:ring-foreground/15">
                  <HugeiconsIcon icon={Search01Icon} size={22} strokeWidth={1.75} className="shrink-0" />
                  <input
                    ref={searchRef}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search bags"
                    aria-label="Search bags"
                    className="w-full min-w-0 bg-transparent text-lg outline-none placeholder:text-muted-foreground"
                  />
                </label>
                <button
                  type="submit"
                  className="cursor-pointer self-stretch bg-foreground px-5 text-[11px] font-medium uppercase tracking-[0.18em] text-background transition-colors hover:bg-foreground/90"
                >
                  Search
                </button>
                <button
                  type="button"
                  aria-label="Close search"
                  onClick={() => setSearchOpen(false)}
                  className="cursor-pointer p-2 transition-colors hover:bg-muted"
                >
                  <HugeiconsIcon icon={Cancel01Icon} size={20} strokeWidth={1.5} />
                </button>
              </form>
              {!query.trim() && tree.length > 0 && (
                <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-x-5 gap-y-2 px-4 pb-6 text-sm">
                  <span className="text-muted-foreground">Popular:</span>
                  {tree.slice(0, 4).map(({ category }) => (
                    <Link
                      key={category.id}
                      href={categoryPath(category)}
                      onClick={() => setSearchOpen(false)}
                      className="underline underline-offset-4 hover:text-muted-foreground"
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </header>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} tree={tree} />
    </>
  );
}