# Zelora

A viral gadgets store for the USA (own branding) built with plain HTML, CSS and JavaScript. No build step. Wired to Supabase (project `zelora-store`, https://islhmbnttogkidcgxcmk.supabase.co) for real auth, products, orders and customers. When Supabase env vars are not set, the store falls back to the old localStorage demo mode, so it keeps working.

## Supabase setup (do once)

1. In Supabase Dashboard, open the `zelora-store` project, run `supabase-seed.sql` in the SQL Editor to load the 24 viral gadgets into the `products` table.
2. In Supabase Dashboard > Settings > API Keys, copy the Project URL and the `anon` public key (never the `service_role` key).
3. In Vercel Dashboard > Project `vasux-bazaar` > Settings > Environment Variables, set:
   - `NEXT_PUBLIC_SUPABASE_URL` = the Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = the anon public key
   Then redeploy. The site reads them at runtime via `/api/config` — no keys are in the code.
4. Create an admin account: sign up on the storefront with the store-owner email, then log in at `admin.html` — admin access is an email allowlist in `supabase.js` (`ZL_ADMIN_EMAILS`), because the `profiles` table has no role column. The old `vasux123` passcode only works when Supabase is not configured.
5. In Supabase Auth settings, confirm whether email confirmation is on — if on, new signups must confirm by email before they can log in.

## Pages

- `index.html` — homepage hero, categories, deals of the day, product grid with search, filters and sort, product detail modal with buyer reviews and stock status, cart drawer, login/signup
- `checkout.html` — delivery address (name, email, phone, address, city, ZIP, state) plus Card / UPI / PayPal / Cash on Delivery (demo checkout, no real payment is processed)
- `orders.html` — order tracking timeline (Pending, Processing, Shipped, Delivered)
- `admin.html` — seller dashboard, hidden endpoint, not linked from the storefront. Passcode: `vasux123`.
  - Products tab: add / full edit / delete, supplier + supplier cost + live profit margin per product, stock status, search, filter by supplier, export catalogue CSV, reset to defaults
  - Import tab: bulk import by pasting CSV or uploading a CSV file, and import from a supplier product link (supplier auto-detected from the link)
  - Orders tab: customer details, per-item supplier to fulfil from, total + profit per order, status change (Pending / Processing / Shipped / Delivered), export orders CSV
- `sitemap.xml`, `robots.txt` — SEO, admin page excluded from indexing

## Catalogue

24 viral gadgets across Smart Gadgets, Audio & Wearables and Home Tech, USD prices, supplier cost, ratings, reviews and sold counts. Images are Unsplash URLs with a fallback placeholder.

## Run locally

Serve the folder with any static server, for example `npx serve .` or `python3 -m http.server`, then open http://localhost:8000.

## Deploy

Static site. Deploy the folder to Vercel as project `vasux-bazaar` with SSO Protection off. Live: https://vasux-bazaar-vasuxpareek24s-projects.vercel.app/

©2026 Vasux.in — Crafted by vasux.in
