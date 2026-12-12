import { cookies } from 'next/headers';
import { createHmac, timingSafeEqual } from 'crypto';
import AdminDashboard from './AdminDashboard';

export const dynamic = 'force-dynamic';

function verifySession(token) {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (!token || !secret) return false;
  const [body, sig] = String(token).split('.');
  if (!body || !sig) return false;
  const expected = createHmac('sha256', secret).update(body).digest('base64url');
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    return Boolean(payload?.exp && Date.now() <= payload.exp);
  } catch {
    return false;
  }
}

export default async function AdminPage() {
  const jar = await cookies();
  const token = jar.get('hi_admin_session')?.value;
  const initiallyAuthed = verifySession(token);

  return <AdminDashboard initiallyAuthed={initiallyAuthed} />;
}
