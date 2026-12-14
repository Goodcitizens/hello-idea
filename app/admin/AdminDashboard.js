'use client';

import { useCallback, useEffect, useState } from 'react';

const RANGES = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: 'Last 7 days' },
  { id: '30d', label: 'Last 30 days' },
  { id: '90d', label: 'Last 90 days' },
  { id: 'all', label: 'All time' },
];

function formatDuration(ms) {
  const totalSec = Math.max(0, Math.round(Number(ms || 0) / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  if (m <= 0) return `${s}s`;
  return `${m}m ${s}s`;
}

function Stat({ label, value, note }) {
  return (
    <div className="admin-stat">
      <p className="admin-stat-value">{value}</p>
      <p className="admin-stat-label">{label}</p>
      {note ? <p className="admin-stat-note">{note}</p> : null}
    </div>
  );
}

function barLabel(row) {
  if (row.label) return row.label;
  if (row.flag || row.city || row.country) {
    return `${row.flag ? `${row.flag} ` : ''}${
      row.city ? `${row.city}${row.country ? `, ${row.country}` : ''}` : row.country
    }`;
  }
  return 'Unknown';
}

function BarList({ rows, empty }) {
  if (!rows?.length) {
    return <p className="admin-empty">{empty}</p>;
  }
  const max = Math.max(...rows.map((r) => r.visitors), 1);
  return (
    <ul className="admin-bars">
      {rows.map((row) => (
        <li key={row.device || `${row.country}-${row.city || row.country}`}>
          <div className="admin-bar-meta">
            <span>{barLabel(row)}</span>
            <span>
              {row.visitors}
              {typeof row.percent === 'number' ? ` · ${row.percent}%` : ''}
            </span>
          </div>
          <div className="admin-bar-track">
            <div
              className="admin-bar-fill"
              style={{ width: `${Math.max(4, (row.visitors / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function AdminDashboard({ initiallyAuthed }) {
  const [authed, setAuthed] = useState(Boolean(initiallyAuthed));
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [range, setRange] = useState('30d');
  const [stats, setStats] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [loadingStats, setLoadingStats] = useState(false);

  const loadStats = useCallback(async (nextRange = range) => {
    setLoadingStats(true);
    setLoadError('');
    try {
      const res = await fetch(`/api/admin/stats?range=${encodeURIComponent(nextRange)}`, {
        cache: 'no-store',
      });
      if (res.status === 401) {
        setAuthed(false);
        setStats(null);
        return;
      }
      const data = await res.json();
      if (!data.ok && data.error) {
        setLoadError(data.error);
      }
      setStats(data);
    } catch {
      setLoadError('Could not load statistics.');
    } finally {
      setLoadingStats(false);
    }
  }, [range]);

  useEffect(() => {
    if (authed) loadStats(range);
  }, [authed, range, loadStats]);

  async function onLogin(e) {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setLoginError(data.error || 'Login failed');
        return;
      }
      setPassword('');
      setAuthed(true);
    } catch {
      setLoginError('Login failed');
    } finally {
      setLoggingIn(false);
    }
  }

  async function onLogout() {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setAuthed(false);
    setStats(null);
  }

  if (!authed) {
    return (
      <main className="admin-shell">
        <div className="admin-login">
          <p className="admin-wordmark">hello idea.</p>
          <h1 className="admin-title">Admin</h1>
          <form onSubmit={onLogin} className="admin-login-form">
            <label className="admin-label" htmlFor="admin-password">
              Password
            </label>
            <div className="admin-pass-row">
              <input
                id="admin-password"
                type="password"
                className="admin-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button type="submit" className="btn solid admin-btn" disabled={loggingIn}>
                {loggingIn ? '…' : 'Go'}
              </button>
            </div>
            {loginError ? <p className="admin-error">{loginError}</p> : null}
          </form>
        </div>
      </main>
    );
  }

  const totals = stats?.totals;

  return (
    <main className="admin-shell">
      <header className="admin-top">
        <div>
          <p className="admin-wordmark">hello idea.</p>
          <h1 className="admin-title">Admin</h1>
        </div>
        <button type="button" className="btn admin-btn" onClick={onLogout}>
          Log out
        </button>
      </header>

      <div className="admin-ranges" role="tablist" aria-label="Date range">
        {RANGES.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={range === item.id}
            className={`admin-range${range === item.id ? ' is-active' : ''}`}
            onClick={() => setRange(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loadError ? <p className="admin-error">{loadError}</p> : null}
      {stats && stats.configured === false ? (
        <p className="admin-note">
          Connect a Neon database in Vercel Storage (free), then redeploy to start collecting
          stats. Tracking begins from that moment — no historical data exists yet.
        </p>
      ) : null}

      <section className="admin-section">
        <h2 className="admin-section-title">Overview</h2>
        <div className="admin-grid">
          <Stat
            label="Total website visits"
            value={loadingStats && !totals ? '…' : (totals?.visits ?? 0).toLocaleString()}
            note="Page views"
          />
          <Stat
            label="Estimated unique visitors"
            value={loadingStats && !totals ? '…' : (totals?.uniqueVisitors ?? 0).toLocaleString()}
            note="Unique sessions in this period"
          />
          <Stat
            label="Successful notebook logins"
            value={loadingStats && !totals ? '…' : (totals?.logins ?? 0).toLocaleString()}
          />
          <Stat
            label="Average active session"
            value={loadingStats && !totals ? '…' : formatDuration(totals?.avgSessionMs || 0)}
            note="While tab visible and active"
          />
        </div>
      </section>

      <section className="admin-section">
        <h2 className="admin-section-title">Idea helper</h2>
        <div className="admin-grid">
          <Stat
            label="Idea Go clicks"
            value={loadingStats && !totals ? '…' : (totals?.ideaClicks ?? 0).toLocaleString()}
            note="First idea box Go"
          />
          <Stat
            label="Perspective Go clicks"
            value={
              loadingStats && !totals ? '…' : (totals?.perspectiveClicks ?? 0).toLocaleString()
            }
            note="Deliberate Go only"
          />
        </div>
      </section>

      <section className="admin-section">
        <h2 className="admin-section-title">Devices</h2>
        <BarList rows={stats?.devices} empty="No device data yet." />
      </section>

      <section className="admin-section">
        <h2 className="admin-section-title">Countries</h2>
        <BarList rows={stats?.countries} empty="No country data yet." />
      </section>

      <section className="admin-section">
        <h2 className="admin-section-title">Cities</h2>
        <BarList rows={stats?.cities} empty="No city data yet." />
      </section>

      <p className="admin-footnote">
        Sydney time · Anonymous usage only · No idea content stored · Stats refresh when you open
        this page
      </p>
    </main>
  );
}
