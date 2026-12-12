import { assertSameOriginWrite, clearAdminSessionCookie } from '../../../../lib/admin-auth';

function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

export async function POST(request) {
  if (!assertSameOriginWrite(request)) {
    return json({ ok: false }, 403);
  }
  return json({ ok: true }, 200, { 'Set-Cookie': clearAdminSessionCookie() });
}
