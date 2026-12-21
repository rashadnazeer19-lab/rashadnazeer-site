// Serves the portfolio at the root of portfolio.rashadnazeer.lk.
// The pages are built into dist/portfolio/ (see src/portfolio.mjs). On the portfolio host:
//   /            -> /portfolio/
//   /<slug>      -> /portfolio/<slug>
//   /robots.txt, /sitemap.xml -> the portfolio's own copies
// Files with an extension (styles.css, images, main.js) are shared with the main site and pass through.
// Every other host (rashadnazeer.lk, *.pages.dev) is untouched.

const PORTFOLIO_HOST = /^portfolio\./i;

export async function onRequest({ request, env, next }) {
  const url = new URL(request.url);
  if (!PORTFOLIO_HOST.test(url.hostname)) return next();

  const p = url.pathname;

  // Tidy old-style or trailing-slash paths so relative links always resolve from the root.
  if (p === '/portfolio' || p.startsWith('/portfolio/')) {
    url.pathname = p.slice('/portfolio'.length) || '/';
    return Response.redirect(url.toString(), 301);
  }
  if (p.length > 1 && p.endsWith('/')) {
    url.pathname = p.replace(/\/+$/, '');
    return Response.redirect(url.toString(), 301);
  }

  let target;
  if (p === '/') target = '/portfolio/';
  else if (p === '/robots.txt' || p === '/sitemap.xml') target = `/portfolio${p}`;
  else if (/^\/[a-z0-9-]+$/i.test(p)) target = `/portfolio${p}`;
  else return next();

  const asset = new URL(target + url.search, url.origin);
  return env.ASSETS.fetch(new Request(asset, request));
}
