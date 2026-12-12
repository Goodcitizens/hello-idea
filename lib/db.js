import { neon } from '@neondatabase/serverless';

let ready;

function databaseUrl() {
  return (
    process.env.DATABASE_URL?.trim() ||
    process.env.NEON_POSTGRES_URL?.trim() ||
    process.env.POSTGRES_URL?.trim() ||
    process.env.POSTGRES_PRISMA_URL?.trim() ||
    ''
  );
}

function getSql() {
  const url = databaseUrl();
  if (!url) return null;
  return neon(url);
}

export function hasDatabase() {
  return Boolean(databaseUrl());
}

async function ensureSchema(sql) {
  await sql`
    CREATE TABLE IF NOT EXISTS analytics_sessions (
      id TEXT PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      country TEXT,
      city TEXT,
      active_ms INTEGER NOT NULL DEFAULT 0
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS analytics_events (
      id BIGSERIAL PRIMARY KEY,
      session_id TEXT,
      type TEXT NOT NULL,
      path TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      country TEXT,
      city TEXT
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS admin_login_attempts (
      ip TEXT PRIMARY KEY,
      fails INTEGER NOT NULL DEFAULT 0,
      window_started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      locked_until TIMESTAMPTZ
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS analytics_events_type_created_idx ON analytics_events (type, created_at)`;
  await sql`CREATE INDEX IF NOT EXISTS analytics_events_created_idx ON analytics_events (created_at)`;
  await sql`CREATE INDEX IF NOT EXISTS analytics_sessions_created_idx ON analytics_sessions (created_at)`;

  // Additive columns for existing Neon databases
  await sql`ALTER TABLE analytics_sessions ADD COLUMN IF NOT EXISTS device TEXT`;
  await sql`ALTER TABLE analytics_events ADD COLUMN IF NOT EXISTS device TEXT`;
}

export async function sql(strings, ...values) {
  const client = getSql();
  if (!client) {
    throw new Error('DATABASE_URL is not configured');
  }
  if (!ready) {
    ready = ensureSchema(client).catch((err) => {
      ready = undefined;
      throw err;
    });
  }
  await ready;
  return client(strings, ...values);
}
