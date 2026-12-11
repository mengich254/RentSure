import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { one } from './db';

const COOKIE = 'rentsure_session';
const sign = (v) => crypto.createHmac('sha256', process.env.SESSION_SECRET).update(v).digest('base64url');

export async function startSession(userId) {
  const body = `${userId}.${Date.now() + 8 * 3600e3}`;
  (await cookies()).set(COOKIE, `${body}.${sign(body)}`, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 8 * 3600 });
}
export async function endSession() {
  (await cookies()).delete(COOKIE);
}

// The user is re-read on every request, so a suspension takes effect immediately.
export async function currentUser() {
  const [id, expires, mac] = ((await cookies()).get(COOKIE)?.value ?? '').split('.');
  if (!mac) return null;
  const good = sign(`${id}.${expires}`);
  if (mac.length !== good.length || !crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(good))) return null;
  if (Number(expires) < Date.now()) return null;
  return one("SELECT id,name,email,phone,role,status FROM users WHERE id=? AND status='active'", [id]);
}

export const isAdvertiser = (u) => u?.role === 'landlord' || u?.role === 'agent';
export const homeFor = (u) => (u.role === 'admin' ? '/admin' : isAdvertiser(u) ? '/landlord' : '/listings');

export async function requireRole(...roles) {
  const user = await currentUser();
  if (!user) redirect('/login?msg=Please+log+in+first');
  if (!roles.includes(user.role)) redirect(`${homeFor(user)}?msg=You+do+not+have+access+to+that+page`);
  return user;
}
