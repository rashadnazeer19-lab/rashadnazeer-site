# rashadnazeer.lk — project brief for Claude

Personal site of Rashad Nazeer. Moved here from a claude.ai Cowork project in Dec 2026; this repo is now the source of truth.

## What the site is
Three audiences, one site:
- **Home + /marketing** — retail media manager for US CPG brands (Walmart Connect, Roundel/Target, Instacart, Kroger, Amazon…). Results are anonymised on purpose (agency confidentiality): never name client brands.
- **/real-estate** — property in Kandy / Sri Lanka for Sri Lankans in the Gulf. Listings come from `content/listings/*.json`, each gets `/listings/<slug>.html`.
- **/ai-academy** — "Practical AI Academy", a paid AI course for Sri Lankan business owners (price in settings).
Main call to action everywhere is WhatsApp (`data-wa="message"` attributes, wired up in `public/main.js`).

## How it's built
- Zero-dependency static builder: `node build.mjs` → `dist/` (gitignored). Cloudflare Pages runs it on every push to `main` (GitHub: rashadnazeer19-lab/rashadnazeer-site).
- `src/pages/*.mjs` — one file per page; each exports `(ctx) => ({ title, description, path, active, schema, body })`. `build.mjs` wraps it in the shared header/footer/SEO layout and adds it to the sitemap.
- `src/data.mjs` — wins, testimonials, career, certs, portfolio totals.
- `src/listing.mjs` — listing detail page template.
- `content/settings.json` — WhatsApp, email, links, course price, analytics token.
- `public/` — copied to `dist/` as-is: `styles.css`, `main.js`, images, `_headers`, `_redirects`, `/admin` (Sveltia CMS).
- `functions/api/auth.js` + `callback.js` — GitHub OAuth for the CMS at /admin (needs `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` in Cloudflare).

## Design system (in `public/styles.css` `:root`)
Emerald `#0B5D45` (dark `#08402F`), night `#0C1F19`, ivory `#F7F5EF`, gold `#B8924A` / `#D9B76E`, mint `#9ED8BF`, ink `#0E1B17`.
Fraunces (serif headings) + Inter (body). 20px radius, pill buttons, soft shadows, `.reveal` scroll animations.
Writing style: plain, short sentences, concrete numbers, no hype.

## Portfolio — portfolio.rashadnazeer.lk
Performance marketing portfolio (Meta, Google, B2B, events, retail media): a hub plus one page per case study.
- Content: `src/portfolio-data.mjs` (cases, career, credentials). Templates: `src/portfolio.mjs`. Built into `dist/portfolio/`.
- `functions/_middleware.js` serves `dist/portfolio/` at the root of any `portfolio.*` host; other hosts are untouched. Links in the portfolio are relative so they work at both `rashadnazeer.lk/portfolio/` and the subdomain. `public/_routes.json` keeps static assets off the function.
- Way back to the main site: links marked `data-main-only` (top bar, phone menu, breadcrumb, footer) show at `rashadnazeer.lk/portfolio/`; the middleware strips them on `portfolio.rashadnazeer.lk`, which is the portfolio-only link for clients.
- Evidence rules (from the private master brief, Dec 2026): client names anonymised until approved (approved so far: QNB and Spartan Race, 21 Dec 2026; competitor names stay hidden); only numbers backed by a report or log; CV-only claims sit in each case's `pending` list and are never rendered; plans are labelled as plans, observed ROAS is never called uplift.
- Ad-account screenshots: `public/images/portfolio/`, listed per case in `shots`, shown on each case and collected on `/screenshots` (portfolio nav + a button on the hub). Account IDs and competitor names are covered in the image pixels themselves (never with CSS overlays), from the originals in Rashad's "Campaign Portfolio" deck. Images are cached 30 days: bump `SHOT_V` in `src/portfolio.mjs` when a file changes.
- Local test: `.claude/launch.json` → `site` (wrangler pages dev on :8790), then open `http://portfolio.localhost:8790/`.
- A Google Doc version exists in Rashad's Drive ("Rashad Nazeer: Performance Marketing Portfolio"); it was generated from the same data file but is not kept in sync automatically.

## Subprojects
- **`apps/lend/`** — private tracker for money lent to and borrowed from friends (each loan has `direction`: lent/borrowed), meant for its own subdomain (lend.rashadnazeer.lk). Personal use only: the only link to it is a small lock "Lend" in the footer bottom bar (user asked for it, 14 Dec 2026, to open it on the phone); keep it out of the sitemap and nav. See `apps/lend/README.md`.
