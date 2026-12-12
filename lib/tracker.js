'use client';

const SESSION_KEY = 'hi_sid';
const PING_MS = 15000;
const IDLE_MS = 60000;

function randomId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID().replace(/-/g, '').slice(0, 32);
  }
  return `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
}

export function getSessionId() {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = randomId();
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return randomId();
  }
}

function send(payload) {
  try {
    const body = JSON.stringify(payload);
    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: 'application/json' });
      navigator.sendBeacon('/api/collect', blob);
      return;
    }
    fetch('/api/collect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // ignore
  }
}

export function trackPageView(path = '/') {
  send({ type: 'page_view', sessionId: getSessionId(), path });
}

export function trackLoginSuccess() {
  // Prefer server-side count via /api/auth; this is a fallback no-op path if needed
  send({ type: 'login_success', sessionId: getSessionId() });
}

/** Active-time heartbeats while the tab is visible and the visitor is interacting. */
export function startActivityTracker() {
  if (typeof window === 'undefined') return () => {};

  let activeAccum = 0;
  let lastActive = Date.now();
  let visible = document.visibilityState === 'visible';
  let lastPing = Date.now();

  const bump = () => {
    lastActive = Date.now();
  };

  const onVisibility = () => {
    visible = document.visibilityState === 'visible';
    if (visible) lastActive = Date.now();
  };

  window.addEventListener('pointerdown', bump, { passive: true });
  window.addEventListener('keydown', bump, { passive: true });
  window.addEventListener('scroll', bump, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);

  const timer = window.setInterval(() => {
    const now = Date.now();
    if (visible && now - lastActive < IDLE_MS) {
      activeAccum += Math.min(PING_MS, now - lastPing);
    }
    lastPing = now;
    if (activeAccum > 0) {
      const delta = activeAccum;
      activeAccum = 0;
      send({
        type: 'session_ping',
        sessionId: getSessionId(),
        activeMsDelta: delta,
      });
    }
  }, PING_MS);

  return () => {
    window.clearInterval(timer);
    window.removeEventListener('pointerdown', bump);
    window.removeEventListener('keydown', bump);
    window.removeEventListener('scroll', bump);
    document.removeEventListener('visibilitychange', onVisibility);
  };
}
