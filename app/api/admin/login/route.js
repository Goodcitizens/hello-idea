import {
  adminConfigured,
  assertSameOriginWrite,
  checkLoginAllowed,
  clearLoginFailures,
  createAdminSessionCookie,
  recordLoginFailure,
  verifyAdminPassword,
} from '../../../../lib/admin-auth';

function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

export async function POST(request) {
  if (!assertSameOriginWrite(request)) {
    return json({ ok: false, error: 'Forbidden' }, 403);
  }

  if (!adminConfigured()) {
    return json(
      {
        ok: false,
        error:
          'Admin login is not configured. In Vercel → Settings → Environment Variables, add ADMIN_PASSWORD (e.g. Luna), then Redeploy.',
      },
      503,
    );
  }

  const gate = await checkLoginAllowed(request);
  if (!gate.ok) {
    return json(
      { ok: false, error: `Too many attempts. Try again in ${gate.retryAfterMin || 15} minutes.` },
      429,
    );
  }

  let password = '';
  try {
    const body = await request.json();
    password = typeof body?.password === 'string' ? body.password : '';
  } catch {
    return json({ ok: false, error: 'Invalid request' }, 400);
  }

  if (!verifyAdminPassword(password)) {
    await recordLoginFailure(request);
    return json({ ok: false, error: 'Incorrect password' }, 401);
  }

  await clearLoginFailures(request);
  return json(
    { ok: true },
    200,
    { 'Set-Cookie': createAdminSessionCookie() },
  );
}
