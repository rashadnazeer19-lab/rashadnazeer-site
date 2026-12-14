# Lend — lend.rashadnazeer.lk

A private tracker for money between you and friends, both ways: what you lent them, what you borrowed from them,
every repayment, and any receipts or agreements.
Personal use only. It is never linked from the public site.

## What it does
- **People**: add a friend (name, optional phone for WhatsApp reminders, note).
- **Loans**: each one is either *I lent* (they owe you) or *I borrowed* (you owe them). Amount, currency (LKR by default; USD, AED, SAR, QAR, GBP, EUR, INR, AUD, CAD, SGD), date lent, optional due date, reason, note, files.
- **Repayments**: money coming back to you, or you paying back. Record each instalment with date, note and a receipt. "Paid in full" settles the rest in one tap. A repayment can never take a loan below zero.
- **Files**: photos, PDFs and documents up to 15 MB each, on a loan or a repayment.
- **Overview**: owed to you and you owe, per currency, with the net when both exist. Who is overdue or due within
  7 days. Filters: Open / Owe me / I owe / Settled. Search looks at everyone.
- **Backup**: the download icon (top right) saves everything as JSON (file contents stay in storage).

## How it's built
- Cloudflare Pages: static UI in `public/` (no build step), API in `functions/api/[[path]].js`.
- D1 (SQLite) for records (`migrations/`), R2 for files. Amounts are stored in cents.
- `functions/_middleware.js` checks the Cloudflare Access sign-in on **every** request, so the
  `*.pages.dev` address is locked too. If the Access settings are missing, the app refuses to open.

## Run it on your Mac
```bash
cd apps/lend
npm install
cp .dev.vars.example .dev.vars   # local-only switch that skips sign-in on localhost
npm run dev                      # → http://localhost:8788
```
Local data lives in `apps/lend/.wrangler/` (not committed).

## Put it online (one time, about 15 minutes)

1. **Sign in to Cloudflare from the terminal**
   ```bash
   cd apps/lend && npx wrangler login
   ```
2. **Create the database and file bucket**
   ```bash
   npx wrangler d1 create lend
   npx wrangler r2 bucket create lend-docs
   ```
   Copy the `database_id` it prints into `wrangler.toml`, then create the tables:
   ```bash
   npm run db:migrate
   ```
3. **Create the Pages project** — Cloudflare dashboard → Workers & Pages → Create → Pages → connect
   `rashadnazeer19-lab/rashadnazeer-site`.
   - Project name: `rashadnazeer-lend`
   - Root directory: `apps/lend`
   - Build command: leave empty · Output directory: `public`
   - The database and bucket connect automatically from `wrangler.toml`.
4. **Add the subdomain** — the project → Custom domains → `lend.rashadnazeer.lk`.
5. **Lock it to you** — Cloudflare Zero Trust → Access → Applications → Add → Self-hosted:
   - Domains: `lend.rashadnazeer.lk`, `rashadnazeer-lend.pages.dev` and `*.rashadnazeer-lend.pages.dev`
   - Policy: Allow → Include → Emails → your email
   - Copy the **Application Audience (AUD) tag**, and note your team domain (`<team>.cloudflareaccess.com`).

   Then save them as secrets (they stay out of the repo):
   ```bash
   npx wrangler pages secret put ACCESS_TEAM_DOMAIN --project-name rashadnazeer-lend   # e.g. yourteam.cloudflareaccess.com
   npx wrangler pages secret put ACCESS_AUD --project-name rashadnazeer-lend
   npx wrangler pages secret put ALLOWED_EMAILS --project-name rashadnazeer-lend       # your email
   ```
   Redeploy (push any commit, or Deployments → Retry). Open `https://lend.rashadnazeer.lk`, sign in with the code
   Cloudflare emails you, and add the page to your phone's home screen.

Never set `LOCAL_DEV` in Cloudflare.

## Changing the database later
Add a new file in `migrations/` (e.g. `0002_add_x.sql`), then run `npm run db:migrate`.
