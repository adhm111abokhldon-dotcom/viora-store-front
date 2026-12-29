# Viora guest storefront

Use Node 24 and npm ci. Copy .env.example to .env.local and run npm run dev. The default environment uses VIORA_API_URL=https://viora-store-backend.onrender.com/api. The browser uses TanStack Query through the same-origin /api/catalog route. Keep VIORA_API_URL server-only. The route allows 135 seconds for Render to wake up. Retries share a 150-second budget with up to 12 retries. Recognized crawlers receive server-rendered product metadata.

| Variable | Purpose |
| --- | --- |
| VIORA_API_URL | Nest origin with /api suffix. Defaults to https://viora-store-backend.onrender.com/api. |
| VIORA_WHATSAPP | International number with country code. A blank or malformed value disables ordering. Verify ownership before launch. |
| VIORA_INSTAGRAM | Optional official profile URL |
| VIORA_FACEBOOK | Optional official profile URL |

## Catalog and content

Only GET /products/storefront and GET /products/storefront/:slug are used relative to the configured API base. The storefront passes the selected language as lang=en or lang=ar on both endpoints, including checkout verification. Default lists preserve Nest merchandising order. New arrivals sorts dated non-bundles by creation time. Featured, best seller, category, bundle and concern membership comes from the API. Brand shelves need three non-bundle products and at least two unseen products. Remaining items appear under More skincare. Filters operate on the current localized list. Bundles use the same cart and availability rules as any other product. No fee, reservation or return window is assumed.

Review lib/copy.ts for all store copy, including the guest announcement, about, contact and shipping text. Catalog copy is displayed as supplied. The editorial portraits and textures in public were generated for this design. Product images come only from the catalog. Cloudinary images use Next optimization. Other HTTPS sources render directly.

## Checks

Run npm run lint, npm run typecheck, npm run build and npm run test:journey in order. The journey suite requires Chrome and a free port 3108. Set CHROME_CHANNEL to select another installed Playwright Chromium channel. It launches the production build against a temporary loopback test catalog, intercepts WhatsApp navigation and stops both test servers afterward. Test products and the test phone number are isolated from the application.

For a live smoke test, start the production build locally on 127.0.0.1 port 3109 with the Render catalog and WhatsApp configured. Run node tests/live.mjs. It requires an available product with an image, checks both languages at five viewport widths and intercepts the handoff in Chrome.

Before launch verify the populated public catalog, product photos, business number, social links and bilingual policies. Opening WhatsApp leaves the cart intact. Delivery fields never enter cart storage.

## Pagination

The public endpoint returns an array and rejects page and limit. The interim client adapter in lib/pagination.ts slices 12 results after filtering and sorting. The browser shares the full catalog across pages for each language, with a 60-second stale time. Checkout always requests a fresh list. For larger catalogs, support optional page and limit on GET /products/storefront, returning {items,page,limit,total,totalPages} only when pagination is requested. Apply q, stock and sort before slicing, in addition to existing filters. Preserve the array for unpaged requests including verification. Moving shelves, suggestions and cart lookups off the full list will also be necessary to reduce transfer size.
