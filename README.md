# Viora guest storefront

Use Node 24 and npm ci. Copy .env.example to .env.local and run npm run dev. The default environment uses VIORA_API_URL=https://viora-store-backend.onrender.com/api. The catalog request timeout is 60 seconds to allow Render to wake up. The Next server performs all catalog requests.

| Variable | Purpose |
| --- | --- |
| VIORA_API_URL | Nest origin with /api suffix. Defaults to https://viora-store-backend.onrender.com/api. |
| VIORA_WHATSAPP | International number with country code. A blank or malformed value disables ordering. Verify ownership before launch. |
| VIORA_INSTAGRAM | Optional official profile URL |
| VIORA_FACEBOOK | Optional official profile URL |

## Catalog and content

Only GET /products/storefront and GET /products/storefront/:slug are used relative to the configured API base. Items are ordered newest first by Nest. Viora Picks prioritizes available items across brands. The newest dated items are reserved for New arrivals when enough remain for Picks. Brand collections come from product.brand. Configure reviewed concern and bundle slugs in lib/merchandising.ts. Unlisted bundles stay hidden and unmapped concerns offer guidance via WhatsApp when configured. No fee, reservation or return window is assumed.

Review lib/copy.ts for all store copy, including the guest announcement, about, contact and shipping text. Catalog copy is displayed as supplied. The editorial portraits and textures in public were generated for this design. Product images come only from the catalog. Cloudinary images use Next optimization. Other HTTPS sources render directly.

## Checks

Run npm run lint, npm run typecheck, npm run build and npm run test:journey in order. The journey suite requires Chrome and a free port 3108. Set CHROME_CHANNEL to select another installed Playwright Chromium channel. It launches the production build against a temporary loopback test catalog, intercepts WhatsApp navigation and stops both test servers afterward. Test products and the test phone number are isolated from the application.

For a live smoke test, start the production build locally on 127.0.0.1 port 3109 with the Render catalog and WhatsApp configured. Run node tests/live.mjs. It requires an available product with an image, checks both languages at five viewport widths and intercepts the handoff in Chrome.

Before launch verify the populated public catalog, product photos, business number, social links and bilingual policies. Opening WhatsApp leaves the cart intact. Delivery fields never enter cart storage.
