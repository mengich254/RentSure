import { one } from './db';

// A listing is public only if it is available, its advertiser is active and their verification is approved.
export const VISIBLE = `p.status='available' AND u.status='active'
  AND EXISTS (SELECT 1 FROM verifications v WHERE v.user_id=u.id AND v.status='approved')`;

export const latestVerification = (userId) =>
  one('SELECT * FROM verifications WHERE user_id=? ORDER BY id DESC LIMIT 1', [userId]);

export const money = (n) => `KES ${Number(n).toLocaleString('en-KE')}`;
export const when = (d) => new Date(d).toLocaleString('en-KE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Nairobi' });
