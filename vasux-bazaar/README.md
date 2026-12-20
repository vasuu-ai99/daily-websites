# Zelora

A viral gadgets store for the USA (own branding) built with plain HTML, CSS and JavaScript. No build step. Catalogue, cart, orders and accounts persist in the browser via localStorage — there is no server backend yet, so data lives on each visitor's own device.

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
