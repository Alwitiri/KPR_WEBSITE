/**
 * POST /api/admin-login — checks the admin credentials and sets the session cookie
 * that middleware.js verifies on every /admin request.
 * Credentials come from Vercel env vars ADMIN_USERNAME / ADMIN_PASSWORD (optional ADMIN_SECRET).
 * The cookie format and signature must match middleware.js.
 */
const crypto = require('node:crypto');

const COOKIE = 'kpr_admin';
const SHORT = 60 * 60 * 8;        // 8 hours
const LONG = 60 * 60 * 24 * 14;   // 14 days with "keep me signed in"

const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();
const same = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));
const safeNext = (n) => (typeof n === 'string' && /^\/admin(\/[^/\\]|\/?$)/.test(n) && !n.startsWith('/admin/login') ? n : '/admin/');

function go(res, url, cookie) {
  res.statusCode = 303;
  res.setHeader('Location', url);
  res.setHeader('Cache-Control', 'no-store');
  if (cookie) res.setHeader('Set-Cookie', cookie);
  res.end();
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') { res.statusCode = 405; res.setHeader('Allow', 'POST'); return res.end('Method not allowed'); }

  const user = (process.env.ADMIN_USERNAME || '').trim();
  const pw = process.env.ADMIN_PASSWORD || '';
  if (!user || pw.length < 8) return go(res, '/admin/'); // middleware shows the "not configured" page
  const secret = process.env.ADMIN_SECRET || 'kpr-admin::' + pw;

  let body = req.body;
  if (typeof body === 'string') body = Object.fromEntries(new URLSearchParams(body));
  body = body || {};
  const u = String(body.username || '').trim(), p = String(body.password || '');
  const next = safeNext(String(body.next || ''));

  const good = same(u.toLowerCase(), user.toLowerCase()) & same(p, pw); // always evaluate both
  if (!good) {
    await new Promise((r) => setTimeout(r, 700)); // slow down guessing
    return go(res, '/admin/login.html?error=1&next=' + encodeURIComponent(next));
  }

  const age = body.remember ? LONG : SHORT;
  const id = Buffer.from(user).toString('base64');
  const exp = Math.floor(Date.now() / 1000) + age;
  const sig = crypto.createHmac('sha256', secret).update(id + '.' + exp).digest('base64url');
  const secure = (req.headers['x-forwarded-proto'] || '').includes('https') ? '; Secure' : '';
  go(res, next, `${COOKIE}=${encodeURIComponent(`${id}.${exp}.${sig}`)}; Path=/admin; Max-Age=${age}; HttpOnly; SameSite=Strict${secure}`);
};
