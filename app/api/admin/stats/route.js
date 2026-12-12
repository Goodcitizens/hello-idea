import { readAdminSession } from '../../../../lib/admin-auth';
import { getDashboardStats } from '../../../../lib/analytics';
import { hasDatabase } from '../../../../lib/db';

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}

const PRESETS = new Set(['today', '7d', '30d', '90d', 'all']);

export async function GET(request) {
  if (!readAdminSession(request)) {
    return json({ ok: false, error: 'Unauthorized' }, 401);
  }

  const { searchParams } = new URL(request.url);
  const range = searchParams.get('range') || '30d';
  if (!PRESETS.has(range)) {
    return json({ ok: false, error: 'Invalid range' }, 400);
  }

  if (!hasDatabase()) {
    return json({
      ok: true,
      configured: false,
      error: 'Database is not connected. Add Neon in Vercel Storage, then redeploy.',
    });
  }

  try {
    const stats = await getDashboardStats(range);
    return json({ ok: true, ...stats });
  } catch (err) {
    return json(
      {
        ok: false,
        configured: true,
        error: err?.message || 'Could not load statistics',
      },
      500,
    );
  }
}
