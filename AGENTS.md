<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Klasiki storefront

The customer-facing shop for Klasiki, a Bangladeshi brand selling clothing, accessories and home goods (not only leather bags). The admin panel is a separate project; don't change it from here unless asked.

- Stack: Next.js 16 (Turbopack, `cacheComponents`, `partialPrefetching`), React 19, Tailwind v4, TanStack Query, zustand, react-hook-form + zod.
- Checks before calling work done: `npx tsc --noEmit`, `npm run lint`, `npm run build`. There is no test suite. Don't run `tsc` during a build: the build rewrites `.next/types` and `tsc` then fails for no real reason.
- Line endings are mixed (some files CRLF, some LF). Keep whatever a file already uses, so diffs stay readable.

## Backend

- Base URL is `NEXT_PUBLIC_API_URL`. It is the live backend: never send a real `POST /orders` or review while testing. Stub `fetch` instead.
- It sleeps when idle, so the first request can take up to a minute. Loaders in `lib/server/data.ts` throw on failure on purpose, so a failed result is never cached. Callers catch the error and show a fallback.
- `GET /products` returns no photos or variants. `withDetails` in `lib/api/products.ts` makes one extra request per product to get them. If the backend adds `images` to the list, remove that step.
- Convert API responses to our types in `lib/api/*`. Components never read raw API fields.

## Business rules

- **Payment:** cash on delivery only. Someone calls to confirm each order. Don't mention bKash or online payment; if it is needed, the customer is told on the call. Use `PAYMENT_NOTE` from `lib/site.ts`.
- **Variants:** options come from `attributes` (colour first, then size). If they are inconsistent, the picker falls back to variant names. A product without variants uses the cart id `base-<productId>`, and its order line has no `product_variant_id`.
- **Pre-order:** only applies at zero stock, with a maximum of 10. Use the helpers in `lib/product-utils.ts` for price, stock and photos.
- **Bundles:** the admin's bundles are products offered alongside another one, shown as "Goes well with this". If the product's `unit` is `set`, they are its contents, shown as "What's in the set".
- **Phone numbers:** always pass through `normalizePhone`, so orders can be tracked however the number is typed.
- **Order notes:** start with `Source: Website`. The admin reads that prefix.

## Checkout safety

- If an order is sent but no clear reply comes back (dropped connection, 502-504, unreadable body), it may have been saved. Tell the customer to call before ordering again; never "try again".
- One submit sends one order. Keep the `sending` ref in `app/checkout/page.tsx`.
- Order errors stay on the page, not in a toast.
- Customer-started requests use `sendRequest` and `errorMessage` from `lib/api/http.ts`, so nobody sees "Failed to fetch" or "Internal server error".
- The cart is re-checked against live prices and stock at checkout (`lib/cart/use-cart-revalidation.ts`).
- Browser storage can be blocked. Use `lib/last-order.ts` for the confirmation page.

## Design

- Black and white, square corners, no shadows. `--sale` is the only accent, for sale prices and low stock. Tokens are in `app/globals.css`.
- Marcellus (`font-serif`) for headings, Inter for everything else. Sentence case, no all-caps labels.
- The handwritten wordmark in the home banner is the one page-load animation. Other motion only answers something the customer does, and all of it respects "reduce motion".
- Aim for quiet and premium: no countdowns, pop-ups or scattered discount badges.
- Write in plain, short English. Don't claim something is handmade or leather unless it is true of that product.
- Unfinished text goes in `<Todo>` (`components/info/info-page.tsx`), which is hidden in production.

## Open items (28 December 2026)

Needs the owner:
- Real product photos (the current ones are placeholders) and fuller descriptions.
- Text for the Terms, exchange policy, delivery times, support hours and About page. Search for `<Todo`.
- Remove "Test category" and the test products in the admin.
- Place and track one real order. This has never been tested end to end.

Ideas suggested, not yet agreed:
- Size guide, plus a fabric and care section on product pages (suggested first).
- A full-width campaign photo below the home banner, and named collections.
- A "Combos" category in the admin for sets; a home page section once there are 3 or 4.
- "Add all to cart" under "Goes well with this".

Known and left as is:
- Missing products show the not-found page but return HTTP 200 (with noindex).
- Several `components/ui` files are unused.
