# Gajanana Printing & Promotions — Website
React + Vite. Site data lives in `src/data/*.json`. Enquiries go to WhatsApp (+91 74834 44705).

## Run locally
```
npm install
npm run dev        # http://localhost:5173
npm run validate   # checks products + image files
npm run build      # production build in dist/
```
## Change content (edit the files directly)
- Phone, email, hero text, Instagram, JustDial, WhatsApp welcome message and topics, address/hours/map: `src/data/site.json`
- Services: `src/data/products.json` (id, title, category, description, image, options)
- Our Projects / Our Work: `src/data/projects.json` · Client industries: `industries` in `site.json`
- Optional helper: `npm run editor` (local only) edits products/site details and exports JSON.

## Pictures (HD)
All pictures are in `public/images/`. Replace a file with your own HD photo using the SAME file name. See `public/images/README.txt` for names and sizes.

## Push to GitHub
```
git init && git add . && git commit -m "Gajanana website"
git branch -M main
git remote add origin https://github.com/<you>/gajanana-printing.git
git push -u origin main
```
## Host on Vercel
1. vercel.com → sign in with GitHub → Add New → Project → import the repo → Deploy (Vite is detected automatically).
2. Replace `YOUR-DOMAIN` in `public/robots.txt` and `public/sitemap.xml` with your real domain, then push.

## Turn on the visitor dashboard (one-time, free)
The dashboard at `/dashboard` counts page views and button clicks anonymously (no cookies, IP addresses or personal data).
1. Vercel project → **Storage** → create **Upstash Redis** (free plan) from the Marketplace and connect it to this project. Vercel adds the `KV_REST_API_URL` and `KV_REST_API_TOKEN` variables itself.
2. Project → Settings → **Environment Variables** → add `DASHBOARD_KEY` with a long password of your choice.
3. **Redeploy**, then open `https://your-domain/dashboard` and enter that key.
Counting starts after this setup. It does not work with `npm run dev`.

## Email copy of the "other service" form
The form emails `Gajananaprintz@gmail.com` through FormSubmit (free). The first time anyone submits it, FormSubmit sends an activation email to that address — click the confirm link once, and later enquiries arrive normally. WhatsApp always works without it.
