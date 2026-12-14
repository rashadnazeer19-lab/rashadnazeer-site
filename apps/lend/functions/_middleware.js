// Every request (pages, files and API) must carry a valid Cloudflare Access sign-in.
// Access sits in front of lend.rashadnazeer.lk; this check also covers the *.pages.dev
// address and anything that reaches the app without going through Access.

let certsCache = { at: 0, keys: [] };

const b64urlToBytes = (s) => {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};
const b64urlJson = (s) => JSON.parse(new TextDecoder().decode(b64urlToBytes(s)));

async function getKeys(team) {
  if (Date.now() - certsCache.at < 3600_000 && certsCache.keys.length) return certsCache.keys;
  const res = await fetch(`https://${team}/cdn-cgi/access/certs`);
  if (!res.ok) throw new Error('Could not load Access certificates');
  const { keys = [] } = await res.json();
  certsCache = { at: Date.now(), keys };
  return keys;
}

async function verifyAccessJwt(token, env) {
  const team = String(env.ACCESS_TEAM_DOMAIN || '').replace(/^https?:\/\//, '').replace(/\/+$/, '');
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [h, p, s] = parts;
  const header = b64urlJson(h);
  const payload = b64urlJson(p);
  if (header.alg !== 'RS256') return null;

  const jwk = (await getKeys(team)).find((k) => k.kid === header.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64urlToBytes(s), new TextEncoder().encode(`${h}.${p}`));
  if (!ok) return null;

  const now = Math.floor(Date.now() / 1000);
  const aud = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!aud.includes(env.ACCESS_AUD)) return null;
  if (payload.iss !== `https://${team}`) return null;
  if (!payload.exp || payload.exp < now) return null;
  if (payload.nbf && payload.nbf > now + 60) return null;

  const allowed = String(env.ALLOWED_EMAILS || '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);
  const email = String(payload.email || '').toLowerCase();
  if (allowed.length && !allowed.includes(email)) return null;
  return email || 'access-user';
}

const deny = (status, msg) => new Response(msg, {
  status,
  headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
});

// Files a phone needs to install the app. They hold no data, and phones fetch them without the sign-in cookie.
const PUBLIC = new Set(['/manifest.webmanifest', '/sw.js', '/favicon.svg', '/icon-192.png', '/icon-512.png', '/icon-maskable-512.png', '/apple-touch-icon.png', '/robots.txt']);

export async function onRequest(context) {
  const { request, env, next, data } = context;
  if (request.method === 'GET' && PUBLIC.has(new URL(request.url).pathname)) return next();

  // Local development only: `.dev.vars` sets LOCAL_DEV=true. Never set it in Cloudflare.
  if (env.LOCAL_DEV === 'true') {
    const host = new URL(request.url).hostname;
    if (host === 'localhost' || host === '127.0.0.1') { data.user = 'local'; return next(); }
  }

  if (!env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) {
    return deny(503, 'Lend is locked: Cloudflare Access is not configured yet (ACCESS_TEAM_DOMAIN / ACCESS_AUD).');
  }

  const cookie = ((request.headers.get('Cookie') || '').match(/(?:^|;\s*)CF_Authorization=([^;]+)/) || [])[1];
  const token = request.headers.get('Cf-Access-Jwt-Assertion') || cookie;
  if (!token) return deny(403, 'Sign in through lend.rashadnazeer.lk.');

  try {
    const user = await verifyAccessJwt(token, env);
    if (!user) return deny(403, 'Not allowed.');
    data.user = user;
  } catch {
    return deny(503, 'Could not verify sign-in. Try again in a moment.');
  }
  return next();
}
