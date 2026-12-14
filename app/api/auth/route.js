import { timingSafeEqual } from 'crypto';
import { recordAnalytics, shouldExcludeRequest } from '../../../lib/analytics';
import { detectDevice, readGeo } from '../../../lib/geo';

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
  // Notebook password matches the on-site hint (page 48, begins with K).
  // Use SITE_PASSWORD_OVERRIDE only if you need a temporary different value.
  const expected = process.env.SITE_PASSWORD_OVERRIDE || 'Keep';

  let password = '';
  let sessionId = '';
  try {
    const body = await request.json();
    password = typeof body?.password === 'string' ? body.password.trim() : '';
    sessionId = typeof body?.sessionId === 'string' ? body.sessionId : '';
  } catch {
    return json({ ok: false }, 400);
  }

  if (!password || !safeEqual(password, expected)) {
    return json({ ok: false }, 401);
  }

  try {
    if (!shouldExcludeRequest(request)) {
      const { country, city } = readGeo(request);
      await recordAnalytics({
        type: 'login_success',
        sessionId,
        country,
        city,
        device: detectDevice(request),
      });
    }
  } catch {
    // Analytics must never block notebook access
  }

  return json({ ok: true });
}
