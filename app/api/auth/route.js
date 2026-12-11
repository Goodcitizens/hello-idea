import { timingSafeEqual } from 'crypto';

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export async function POST(request) {
  const expected = process.env.SITE_PASSWORD || process.env.NOTEBOOK_PASSWORD;
  if (!expected) {
    return json({ ok: false, error: 'Sign-in is temporarily unavailable.' }, 503);
  }

  let password = '';
  try {
    const body = await request.json();
    password = typeof body?.password === 'string' ? body.password.trim() : '';
  } catch {
    return json({ ok: false }, 400);
  }

  if (!password || !safeEqual(password, expected)) {
    return json({ ok: false }, 401);
  }

  return json({ ok: true });
}
