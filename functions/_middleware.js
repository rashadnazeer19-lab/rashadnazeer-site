// Serves the portfolio at the root of portfolio.rashadnazeer.lk.
// The pages are built into dist/portfolio/ (see src/portfolio.mjs). On the portfolio host:
//   /            -> /portfolio/
//   /<slug>      -> /portfolio/<slug>
//   /robots.txt, /sitemap.xml -> the portfolio's own copies
// Files with an extension (styles.css, images, main.js) are shared with the main site and pass through.
// The links back to rashadnazeer.lk ([data-main-only]) are removed here, so clients see only the portfolio.
// Other hosts (rashadnazeer.lk, *.pages.dev) are untouched, except that a missing /portfolio/... page gets
// a <base> so the relative links on the portfolio's 404 page work at any depth.

const PORTFOLIO_HOST = /^portfolio\./i;

const isHtml = (res) => (res.headers.get('content-type') || '').includes('text/html');
const withBase = (rw, base) => rw.on('head', { element(el) { el.prepend(`<base href="${base}">`, { html: true }); } });

export async function onRequest({ request, env, next }) {
  const url = new URL(request.url);
  const p = url.pathname;
  if (!PORTFOLIO_HOST.test(url.hostname)) {
    const res = await next();
    if (res.status !== 404 || !p.startsWith('/portfolio/') || !isHtml(res)) return res;
    return withBase(new HTMLRewriter(), '/portfolio/').transform(res);
  }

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
  else if (!p.startsWith('/api/') && /^(\/[a-z0-9_-]+)+$/i.test(p)) target = `/portfolio${p}`;
  else return next();

  const asset = new URL(target + url.search, url.origin);
  const res = await env.ASSETS.fetch(new Request(asset, request));
  if (!isHtml(res)) return res;
  const rw = new HTMLRewriter().on('[data-main-only]', { element(el) { el.remove(); } });
  if (res.status === 404) withBase(rw, '/');
  return rw.transform(res);
}
