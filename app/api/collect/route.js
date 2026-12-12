import { recordAnalytics, shouldExcludeRequest } from '../../../lib/analytics';
import { detectDevice, readGeo } from '../../../lib/geo';

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function POST(request) {
  try {
    if (shouldExcludeRequest(request)) {
      return json({ ok: true, skipped: true });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ ok: false }, 400);
    }

    const type = typeof body?.type === 'string' ? body.type : '';
    const sessionId = typeof body?.sessionId === 'string' ? body.sessionId : '';
    const path = typeof body?.path === 'string' ? body.path.slice(0, 64) : '/';
    const activeMsDelta = Number(body?.activeMsDelta) || 0;
    const { country, city } = readGeo(request);
    const device = detectDevice(request);

    await recordAnalytics({
      type,
      sessionId,
      path,
      country,
      city,
      device,
      activeMsDelta,
    });

    return json({ ok: true });
  } catch {
    // Never disrupt the public site
    return json({ ok: true, skipped: true });
  }
}
