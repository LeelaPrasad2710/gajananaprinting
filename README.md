# Gajanana Printing & Promotions — V2

React + Vite, Vercel, JSON. No database is required or used by the default configuration. Price is always on request. Existing contact number, 62 services and images retained.

## Run / validate
```sh
npm ci
npm run dev
npm run validate
npm test
npm run build
npm run preview
```

## What's new
- Complete responsive visual redesign, three business divisions, category navigation, service catalogue and business packages.
- Dedicated service image references for Digital Flex and No-Parking Boards. These reuse relevant supplied artwork; no new actual project photograph was fabricated.
- JPEG encoding verified and files optimized; original upload remains your backup.
- Relevance-based search and exact synonyms, URL-based filters, route scroll handling.
- Product options specific to service type, optional custom details, validated quantities.
- Persistent multi-item quotation basket, editable quantities/options, remove items, package selection, message preview/copy and WhatsApp hand-off. No payment or customer account. Selected artwork is not uploaded: attach it in WhatsApp.
- Technical SEO: build generates route-specific HTML metadata, canonical URLs, social previews, sitemap covering all visible services and robots.txt. Update `baseUrl` in site.json when connecting your custom domain. This is a client-rendered SPA with prebuilt metadata, not a full server-rendered website.
- Existing contact form still provides WhatsApp and attempts an email copy via FormSubmit. FormSubmit must be activated by the owner and delivery verified. Actual WhatsApp messages are sent only by the customer.
- Existing local editor and optional legacy analytics dashboard retained. Live analytics are OFF by default (no database). If the owner intentionally changes that decision later, set site.json analyticsEnabled to true and configure legacy analytics environment variables including ENABLE_LEGACY_ANALYTICS=true, DASHBOARD_KEY, KV_REST_API_URL, KV_REST_API_TOKEN; otherwise do not create storage. Sample dashboard remains available.
- Showcase images are identified as illustrative examples rather than claiming that they are verified completed projects.

## Content
- `src/data/site.json`: business details, domain, contact, homepage and navigation preferences.
- `src/data/products.json`: services, images and quotation option values. Proposed specifications must be checked against actual production capabilities before publishing.
- `src/data/packages.json`: recommended package groupings, editable service IDs.
- `src/data/projects.json`: showcase examples.
- `src/data/clients.json`: verified client entries only.
- `npm run editor`: local-only JSON export editor.
- To use a PDF catalogue, add the actual approved PDF to public and set catalogueUrl in site.json (e.g. /catalogue.pdf). No fake catalogue, prices, client logos, reviews, address or operating hours have been added.

## Update existing GitHub repository
1. Make a backup of the original local folder.
2. Extract this release to a temporary folder.
3. Copy the release contents into your existing Gajanana Git folder (keep existing .git and secret .env files; do not replace those).
4. Run npm ci, npm run validate, npm test, npm run build and npm run dev. Verify real business specifications and visual branding.
5. git add . ; git commit -m "Upgrade Gajanana website to V2" ; git push origin main
6. Vercel will build and redeploy if existing Git integration is enabled. Test deep links, mobile navigation, WhatsApp hand-off and real contact email delivery on the deployed site. No deployment performed from this workspace.

## Optional browser smoke tests
Install Python Playwright + Chromium, start npm run dev, then run `python tests/browser_smoke.py`. You may set CHROMIUM_PATH to your Chromium executable.
