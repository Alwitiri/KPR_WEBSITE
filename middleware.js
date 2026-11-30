/**
 * KPR admin login — Vercel Routing Middleware (runs on Vercel's edge before any /admin file is served).
 *
 * Credentials come from Vercel environment variables, never from this file:
 *   ADMIN_USERNAME   admin login name
 *   ADMIN_PASSWORD   admin password (changing it signs everyone out)
 *   ADMIN_SECRET     optional extra secret for signing sessions (defaults to a value derived from the password)
 *
 * Flow: /admin/* without a valid session cookie → /admin/login.html.
 * The login form posts to /api/admin-login (api/admin-login.js), which checks the
 * credentials and sets a signed, HttpOnly session cookie. /admin/logout clears it.
 */
export const config = { matcher: ['/admin', '/admin/:path*'] };

const COOKIE = 'kpr_admin';
const enc = new TextEncoder();

const pass = () => new Response(null, { headers: { 'x-middleware-next': '1' } }); // continue to the static file
const redirectTo = (origin, url, headers = {}) => new Response(null, { status: 303, headers: { Location: origin + url, 'Cache-Control': 'no-store', ...headers } });

function env() {
  const user = (process.env.ADMIN_USERNAME || '').trim();
  const pw = process.env.ADMIN_PASSWORD || '';
  return { user, pw, secret: process.env.ADMIN_SECRET || 'kpr-admin::' + pw, ok: !!(user && pw.length >= 8) };
}

async function hmac(secret, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// Compare two strings without leaking where they differ (hash both first so lengths match).
async function same(a, b) {
  const [x, y] = await Promise.all([a, b].map((s) => crypto.subtle.digest('SHA-256', enc.encode(String(s)))));
  const u = new Uint8Array(x), v = new Uint8Array(y);
  let d = 0; for (let i = 0; i < u.length; i++) d |= u[i] ^ v[i];
  return d === 0;
}

function readCookie(req) {
  const m = (req.headers.get('cookie') || '').match(new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]+)'));
  return m ? decodeURIComponent(m[1]) : '';
}

async function validSession(req, e) {
  const [user, exp, sig] = readCookie(req).split('.');
  if (!user || !exp || !sig || Date.now() / 1000 > +exp) return false;
  return (await same(user, btoa(e.user))) && (await same(sig, await hmac(e.secret, user + '.' + exp)));
}

const safeNext = (n) => (typeof n === 'string' && /^\/admin(\/[^/\\]|\/?$)/.test(n) && !n.startsWith('/admin/login') ? n : '/admin/');

function notConfigured() {
  return new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Admin not configured</title>
<body style="font-family:system-ui,sans-serif;background:#0b0b0c;color:#eee;display:grid;place-items:center;min-height:100vh;margin:0;padding:16px">
<div style="max-width:460px"><h1 style="font-size:20px">Admin login isn't set up yet</h1>
<p style="color:#9a9aa3;line-height:1.6">Set <code>ADMIN_USERNAME</code> and <code>ADMIN_PASSWORD</code> (at least 8 characters) in the Vercel project's Environment Variables, then redeploy.</p></div></body>`,
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

export default async function middleware(req) {
  const url = new URL(req.url);
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  const proto = (req.headers.get('x-forwarded-proto') || url.protocol.replace(':', '')).split(',')[0];
  // Absolute redirects on the visitor's own origin (per request — never shared between requests).
  const origin = host ? `${proto}://${host}` : '';
  const redirect = (u, h) => redirectTo(origin, u, h);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const e = env();
  const secure = proto === 'https' ? '; Secure' : '';

  if (path === '/admin/logout') {
    return redirect('/admin/login.html?out=1', { 'Set-Cookie': `${COOKIE}=; Path=/admin; Max-Age=0; HttpOnly; SameSite=Strict${secure}` });
  }

  if (!e.ok) return notConfigured(); // fail closed

  const authed = await validSession(req, e);

  if (path === '/admin/login.html' || path === '/admin/login') {
    if (authed) return redirect(safeNext(url.searchParams.get('next')));
    return pass();
  }

  if (!authed) {
    const next = url.pathname + url.search;
    return redirect('/admin/login.html?next=' + encodeURIComponent(next));
  }

  const res = pass();
  res.headers.set('Cache-Control', 'no-store');
  return res;
}
