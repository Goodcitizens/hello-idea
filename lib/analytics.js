import { hasDatabase, sql } from './db';

const ALLOWED_TYPES = new Set([
  'page_view',
  'session_ping',
  'login_success',
  'idea_click',
  'perspective_click',
]);

const ALLOWED_PATHS = new Set(['/', '/what', '/who', '/legal', '/tool']);

export function isBot(userAgent = '') {
  return /bot|crawl|spider|slurp|facebookexternalhit|preview|wget|curl|python-requests|headless/i.test(
    userAgent,
  );
}

export function shouldExcludeRequest(request, pathname = '') {
  if (pathname.startsWith('/admin')) return true;
  const host = request.headers.get('host') || '';
  if (/localhost|127\.0\.0\.1/i.test(host)) return true;
  if (isBot(request.headers.get('user-agent') || '')) return true;
  return false;
}

function cleanSessionId(id) {
  const value = String(id || '').trim();
  if (!/^[a-zA-Z0-9_-]{8,64}$/.test(value)) return null;
  return value;
}

export async function recordAnalytics({
  type,
  sessionId,
  path,
  country,
  city,
  device = null,
  activeMsDelta = 0,
}) {
  if (!hasDatabase()) return { ok: false, skipped: 'no-db' };
  if (!ALLOWED_TYPES.has(type)) return { ok: false, skipped: 'type' };

  const sid = cleanSessionId(sessionId);
  const safePath =
    type === 'page_view' && ALLOWED_PATHS.has(path) ? path : type === 'page_view' ? '/' : null;
  const delta = Math.max(0, Math.min(Number(activeMsDelta) || 0, 60000));
  const safeDevice =
    device === 'mobile' || device === 'tablet' || device === 'desktop' ? device : null;

  if (sid) {
    await sql`
      INSERT INTO analytics_sessions (id, created_at, last_seen_at, country, city, device, active_ms)
      VALUES (
        ${sid},
        NOW(),
        NOW(),
        ${country},
        ${city},
        ${safeDevice},
        ${type === 'session_ping' ? delta : 0}
      )
      ON CONFLICT (id) DO UPDATE SET
        last_seen_at = NOW(),
        country = COALESCE(analytics_sessions.country, EXCLUDED.country),
        city = COALESCE(analytics_sessions.city, EXCLUDED.city),
        device = COALESCE(analytics_sessions.device, EXCLUDED.device),
        active_ms = analytics_sessions.active_ms + EXCLUDED.active_ms
    `;
  }

  if (type === 'session_ping') {
    return { ok: true };
  }

  await sql`
    INSERT INTO analytics_events (session_id, type, path, country, city, device)
    VALUES (${sid}, ${type}, ${safePath}, ${country}, ${city}, ${safeDevice})
  `;

  return { ok: true };
}

function partsInSydney(date) {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Australia/Sydney',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  return Object.fromEntries(
    fmt
      .formatToParts(date)
      .filter((p) => p.type !== 'literal')
      .map((p) => [p.type, p.value]),
  );
}

function sydneyYmd(date) {
  const p = partsInSydney(date);
  return `${p.year}-${p.month}-${p.day}`;
}

function addDaysYmd(ymd, days) {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

/** Convert Sydney Y-M-D 00:00:00 to a UTC Date */
function sydneyDayStartUtc(ymd) {
  const [y, m, d] = ymd.split('-').map(Number);
  let guess = Date.UTC(y, m - 1, d, 0, 0, 0);
  for (let i = 0; i < 64; i += 1) {
    const p = partsInSydney(new Date(guess));
    const cur = `${p.year}-${p.month}-${p.day}`;
    const hour = Number(p.hour);
    const minute = Number(p.minute);
    const second = Number(p.second);
    if (cur === ymd && hour === 0 && minute === 0 && second === 0) {
      return new Date(guess);
    }
    if (cur < ymd) guess += 15 * 60 * 1000;
    else if (cur > ymd) guess -= 15 * 60 * 1000;
    else guess -= hour * 3600000 + minute * 60000 + second * 1000;
  }
  return new Date(guess);
}

/** Sydney calendar bounds → UTC ISO strings */
export function sydneyRange(preset) {
  const now = new Date();
  const todayYmd = sydneyYmd(now);
  const toExclusiveYmd = addDaysYmd(todayYmd, 1);
  let fromYmd = null;

  switch (preset) {
    case 'today':
      fromYmd = todayYmd;
      break;
    case '7d':
      fromYmd = addDaysYmd(todayYmd, -6);
      break;
    case '30d':
      fromYmd = addDaysYmd(todayYmd, -29);
      break;
    case '90d':
      fromYmd = addDaysYmd(todayYmd, -89);
      break;
    case 'all':
    default:
      fromYmd = null;
      break;
  }

  return {
    from: fromYmd ? sydneyDayStartUtc(fromYmd).toISOString() : null,
    to: sydneyDayStartUtc(toExclusiveYmd).toISOString(),
    label: preset,
  };
}

function flagEmoji(countryCode) {
  if (!countryCode || countryCode.length !== 2) return '🌐';
  const cc = countryCode.toUpperCase();
  return String.fromCodePoint(...[...cc].map((c) => 127397 + c.charCodeAt(0)));
}

async function countEvents(type, from, to) {
  if (from) {
    const rows = await sql`
      SELECT COUNT(*)::int AS n
      FROM analytics_events
      WHERE type = ${type}
        AND created_at >= ${from}
        AND created_at < ${to}
    `;
    return Number(rows[0]?.n || 0);
  }
  const rows = await sql`
    SELECT COUNT(*)::int AS n
    FROM analytics_events
    WHERE type = ${type}
      AND created_at < ${to}
  `;
  return Number(rows[0]?.n || 0);
}

export async function getDashboardStats(preset = '30d') {
  if (!hasDatabase()) {
    return { configured: false };
  }

  const { from, to } = sydneyRange(preset);

  const visits = await countEvents('page_view', from, to);
  const logins = await countEvents('login_success', from, to);
  const ideaClicks = await countEvents('idea_click', from, to);
  const perspectiveClicks = await countEvents('perspective_click', from, to);

  let uniqueVisitors = 0;
  if (from) {
    const rows = await sql`
      SELECT COUNT(DISTINCT session_id)::int AS n
      FROM analytics_events
      WHERE type = 'page_view'
        AND session_id IS NOT NULL
        AND created_at >= ${from}
        AND created_at < ${to}
    `;
    uniqueVisitors = Number(rows[0]?.n || 0);
  } else {
    const rows = await sql`
      SELECT COUNT(DISTINCT session_id)::int AS n
      FROM analytics_events
      WHERE type = 'page_view'
        AND session_id IS NOT NULL
        AND created_at < ${to}
    `;
    uniqueVisitors = Number(rows[0]?.n || 0);
  }

  let avgSessionMs = 0;
  if (from) {
    const rows = await sql`
      SELECT COALESCE(AVG(active_ms) FILTER (WHERE active_ms > 0), 0)::float AS avg_ms
      FROM analytics_sessions
      WHERE created_at >= ${from}
        AND created_at < ${to}
    `;
    avgSessionMs = Math.round(Number(rows[0]?.avg_ms || 0));
  } else {
    const rows = await sql`
      SELECT COALESCE(AVG(active_ms) FILTER (WHERE active_ms > 0), 0)::float AS avg_ms
      FROM analytics_sessions
      WHERE created_at < ${to}
    `;
    avgSessionMs = Math.round(Number(rows[0]?.avg_ms || 0));
  }

  const countries = from
    ? await sql`
        SELECT
          COALESCE(country, 'Unknown') AS country,
          COUNT(DISTINCT session_id)::int AS visitors
        FROM analytics_events
        WHERE type = 'page_view'
          AND created_at >= ${from}
          AND created_at < ${to}
        GROUP BY 1
        ORDER BY visitors DESC
        LIMIT 25
      `
    : await sql`
        SELECT
          COALESCE(country, 'Unknown') AS country,
          COUNT(DISTINCT session_id)::int AS visitors
        FROM analytics_events
        WHERE type = 'page_view'
          AND created_at < ${to}
        GROUP BY 1
        ORDER BY visitors DESC
        LIMIT 25
      `;

  const citiesRaw = from
    ? await sql`
        SELECT
          COALESCE(country, 'Unknown') AS country,
          COALESCE(city, 'Unknown') AS city,
          COUNT(DISTINCT session_id)::int AS visitors
        FROM analytics_events
        WHERE type = 'page_view'
          AND created_at >= ${from}
          AND created_at < ${to}
        GROUP BY 1, 2
        ORDER BY visitors DESC
        LIMIT 40
      `
    : await sql`
        SELECT
          COALESCE(country, 'Unknown') AS country,
          COALESCE(city, 'Unknown') AS city,
          COUNT(DISTINCT session_id)::int AS visitors
        FROM analytics_events
        WHERE type = 'page_view'
          AND created_at < ${to}
        GROUP BY 1, 2
        ORDER BY visitors DESC
        LIMIT 40
      `;

  const totalCountryVisitors = countries.reduce((s, r) => s + Number(r.visitors || 0), 0) || 1;

  const cities = [];
  let other = 0;
  for (const row of citiesRaw) {
    const n = Number(row.visitors || 0);
    if (n < 3 && row.city !== 'Unknown') {
      other += n;
    } else {
      cities.push({
        country: row.country,
        city: row.city,
        visitors: n,
        flag: flagEmoji(row.country === 'Unknown' ? '' : row.country),
      });
    }
  }
  if (other > 0) {
    cities.push({ country: '', city: 'Other', visitors: other, flag: '🌐' });
  }

  const devicesRaw = from
    ? await sql`
        SELECT
          COALESCE(device, 'unknown') AS device,
          COUNT(DISTINCT session_id)::int AS visitors
        FROM analytics_events
        WHERE type = 'page_view'
          AND created_at >= ${from}
          AND created_at < ${to}
        GROUP BY 1
        ORDER BY visitors DESC
      `
    : await sql`
        SELECT
          COALESCE(device, 'unknown') AS device,
          COUNT(DISTINCT session_id)::int AS visitors
        FROM analytics_events
        WHERE type = 'page_view'
          AND created_at < ${to}
        GROUP BY 1
        ORDER BY visitors DESC
      `;

  const deviceOrder = { mobile: 0, tablet: 1, desktop: 2, unknown: 3 };
  const deviceLabels = {
    mobile: 'Mobile',
    tablet: 'Tablet',
    desktop: 'Desktop',
    unknown: 'Unknown',
  };
  const totalDeviceVisitors = devicesRaw.reduce((s, r) => s + Number(r.visitors || 0), 0) || 1;
  const devices = [...devicesRaw]
    .sort(
      (a, b) =>
        (deviceOrder[a.device] ?? 9) - (deviceOrder[b.device] ?? 9) ||
        Number(b.visitors) - Number(a.visitors),
    )
    .map((r) => ({
      device: r.device,
      label: deviceLabels[r.device] || r.device,
      visitors: Number(r.visitors || 0),
      percent: Math.round((Number(r.visitors || 0) / totalDeviceVisitors) * 1000) / 10,
    }));

  return {
    configured: true,
    range: preset,
    totals: {
      visits,
      uniqueVisitors,
      logins,
      ideaClicks,
      perspectiveClicks,
      avgSessionMs,
    },
    countries: countries.map((r) => ({
      country: r.country,
      visitors: Number(r.visitors || 0),
      percent: Math.round((Number(r.visitors || 0) / totalCountryVisitors) * 1000) / 10,
      flag: flagEmoji(r.country === 'Unknown' ? '' : r.country),
    })),
    cities,
    devices,
  };
}

export function formatDuration(ms) {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  if (m <= 0) return `${s}s`;
  return `${m}m ${s}s`;
}
