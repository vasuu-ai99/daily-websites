# Zelora

A viral gadgets store for the USA (own branding) built with plain HTML, CSS and JavaScript. No build step, no backend. Catalogue, cart, orders and accounts persist in the browser via localStorage.

## Pages

- `index.html` — homepage hero, categories, deals of the day, product grid with search, filters and sort, product detail modal, cart drawer, login/signup
- `checkout.html` — delivery address plus UPI / Card / Cash on Delivery (demo checkout, no real payment)
- `orders.html` — order success and tracking timeline (Placed, Packed, Shipped, Out for delivery, Delivered)
- `admin.html` — seller dashboard, hidden endpoint, not linked from the storefront. Passcode: `vasux123`. Add, edit price and delete products, manage order statuses.

## Catalogue

24 viral gadgets across Smart Gadgets, Audio & Wearables and Home Tech, USD prices, ratings, reviews and sold counts. Images are Unsplash URLs with a fallback placeholder.

## Run locally

Serve the folder with any static server, for example `npx serve .` or `python3 -m http.server`, then open http://localhost:8000.

## Deploy

Static site. Deploy the folder to Vercel as project `zelora` with SSO Protection off.

©2026 Vasux.in — Crafted by vasux.in
