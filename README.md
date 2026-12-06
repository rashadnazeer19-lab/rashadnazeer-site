# rashadnazeer.lk

Personal site of Rashad Nazeer. Hosted on Cloudflare Pages.

- **Edit results, testimonials, career:** `src/data.mjs`
- **Edit pages:** `src/pages/*.mjs` (one file per page), styles in `public/styles.css`, interactions in `public/main.js`.
- **Add a property:** go to https://rashadnazeer.lk/admin/, sign in with GitHub, Property listings → New Listing → Publish.
- **Change WhatsApp number, links, course price:** `content/settings.json` (or /admin/ → Site settings).
- **Cloudflare Web Analytics:** paste the token into `cf_analytics_token` in `content/settings.json`, or turn it on in Cloudflare Pages → Metrics.
- **Build:** `node build.mjs` → `dist/`. Cloudflare runs this on every push.

Cloudflare Pages settings: build command `node build.mjs`, output directory `dist`.
Environment variables (for /admin sign-in): `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`.
