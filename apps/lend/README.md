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

## Live setup (done 14 Dec 2026)
- Cloudflare account: rashadnazeer19@gmail.com. Pages project `rashadnazeer-lend` (direct upload, **not** Git-connected).
- D1 database `lend`, R2 bucket `lend-docs`, custom domain `lend.rashadnazeer.lk`.
- Zero Trust team `super-sound-0c39.cloudflareaccess.com`. Access app **Lend** covers `lend.rashadnazeer.lk`,
  `rashadnazeer-lend.pages.dev` and `*.rashadnazeer-lend.pages.dev`; policy "Only Rashad" allows rashadnazeer19@gmail.com.
- Secrets on the Pages project: `ACCESS_TEAM_DOMAIN`, `ACCESS_AUD`, `ALLOWED_EMAILS`.

## Install on your phone
Open lend.rashadnazeer.lk, sign in, then:
- **Android (Chrome):** tap **Install app** at the top (or ⋮ → Install app).
- **iPhone (Safari):** tap **Install app** for the steps: Share → Add to Home Screen.
It opens full-screen from its own icon. `public/sw.js` lets it install and open offline; it never stores money data. The manifest is loaded with `crossorigin="use-credentials"` so the phone sends the Access sign-in cookie when fetching it; no Access bypass rule is needed.

## Deploying changes
Pushing to GitHub does **not** update Lend. After a change:
```bash
cd apps/lend
npm run db:migrate   # only if you added a file in migrations/
npm run deploy
```

Never set `LOCAL_DEV` in Cloudflare.

## Changing the database later
Add a new file in `migrations/` (e.g. `0002_add_x.sql`), then run `npm run db:migrate`.
