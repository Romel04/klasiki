// Absolute site URL for metadata, canonical links and the sitemap.
// Set NEXT_PUBLIC_SITE_URL once the custom domain exists.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

// How paying works. One sentence, reused everywhere so the pages can't disagree.
export const PAYMENT_NOTE =
  "We call to confirm your order, and you pay in cash when it arrives.";

// Shown in the footer. WhatsApp uses the same number unless you set
// NEXT_PUBLIC_WHATSAPP_NUMBER (digits only, with country code, e.g. 8801764962199).
export const CONTACT_PHONE_DISPLAY = "01764-962199";
export const CONTACT_PHONE_TEL = "+8801764962199";
export const CONTACT_EMAIL = "klasikiofficial@gmail.com";
export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "8801764962199";
