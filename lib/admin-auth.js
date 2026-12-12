import { createHmac, timingSafeEqual, randomBytes } from 'crypto';
import { sql, hasDatabase } from './db';
import { clientIp } from './geo';

const COOKIE = 'hi_admin_session';
const MAX_AGE_SEC = 60 * 60 * 12; // 12 hours
const MAX_FAILS = 8;
const LOCK_MS = 15 * 60 * 1000;

function adminPassword() {
  return process.env.ADMIN_PASSWORD?.trim() || '';
}

/** Prefer ADMIN_SESSION_SECRET; otherwise derive from ADMIN_PASSWORD so only one Vercel env var is required. */
function secret() {
  const explicit = process.env.ADMIN_SESSION_SECRET?.trim();
  if (explicit) return explicit;
  const password = adminPassword();
  if (!password) return '';
  return createHmac('sha256', 'hello-idea-admin-session-v1').update(password).digest('hex');
}

export function adminConfigured() {
  return Boolean(adminPassword());
}

function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = createHmac('sha256', secret()).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verify(token) {
  if (!token || !secret()) return null;
  const [body, sig] = String(token).split('.');
  if (!body || !sig) return null;
  const expected = createHmac('sha256', secret()).update(body).digest('base64url');
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!payload?.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export function readAdminSession(request) {
  const raw = request.cookies.get(COOKIE)?.value;
  return verify(raw);
}

export function createAdminSessionCookie() {
  const token = sign({
    v: 1,
    exp: Date.now() + MAX_AGE_SEC * 1000,
    n: randomBytes(8).toString('hex'),
  });
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${MAX_AGE_SEC}${secure}`;
}

export function clearAdminSessionCookie() {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}

function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export async function checkLoginAllowed(request) {
  if (!hasDatabase()) return { ok: true };
  const ip = clientIp(request);
  const rows = await sql`
    SELECT fails, locked_until FROM admin_login_attempts WHERE ip = ${ip}
  `;
  const row = rows[0];
  if (!row) return { ok: true };
  if (row.locked_until && new Date(row.locked_until).getTime() > Date.now()) {
    return { ok: false, retryAfterMin: Math.ceil((new Date(row.locked_until).getTime() - Date.now()) / 60000) };
  }
  return { ok: true };
}

export async function recordLoginFailure(request) {
  if (!hasDatabase()) return;
  const ip = clientIp(request);
  const rows = await sql`
    SELECT fails, window_started_at, locked_until FROM admin_login_attempts WHERE ip = ${ip}
  `;
  const now = new Date();
  if (!rows[0]) {
    await sql`
      INSERT INTO admin_login_attempts (ip, fails, window_started_at)
      VALUES (${ip}, 1, ${now.toISOString()})
    `;
    return;
  }
  let fails = Number(rows[0].fails) || 0;
  const windowStart = new Date(rows[0].window_started_at).getTime();
  if (Date.now() - windowStart > LOCK_MS) fails = 0;
  fails += 1;
  const lockedUntil = fails >= MAX_FAILS ? new Date(Date.now() + LOCK_MS).toISOString() : null;
  await sql`
    UPDATE admin_login_attempts
    SET fails = ${fails},
        window_started_at = ${fails === 1 ? now.toISOString() : rows[0].window_started_at},
        locked_until = ${lockedUntil}
    WHERE ip = ${ip}
  `;
}

export async function clearLoginFailures(request) {
  if (!hasDatabase()) return;
  const ip = clientIp(request);
  await sql`DELETE FROM admin_login_attempts WHERE ip = ${ip}`;
}

export function verifyAdminPassword(password) {
  const expected = adminPassword();
  if (!expected || !password) return false;
  return safeEqual(password.trim(), expected);
}

export function assertSameOriginWrite(request) {
  const site = request.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin' && site !== 'none') {
    return false;
  }
  return true;
}
