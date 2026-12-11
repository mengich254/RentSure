'use server';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';
import { query, one } from '@/lib/db';
import { startSession, endSession, requireRole, homeFor } from '@/lib/auth';
import { VISIBLE, latestVerification } from '@/lib/listings';

const text = (f, k, max = 255) => String(f.get(k) ?? '').trim().slice(0, max);
const go = (path, msg) => redirect(`${path}${path.includes('?') ? '&' : '?'}msg=${encodeURIComponent(msg)}`);

const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' };
const MAGIC = { jpg: 'ffd8ff', png: '89504e47', webp: '52494646', pdf: '25504446' };

// Returns the stored file name, or null when the upload is missing, too large or not an allowed type.
async function save(file, dir, allowed) {
  if (!file?.size || file.size > 4 * 1024 * 1024) return null;
  const ext = TYPES[file.type];
  if (!ext || !allowed.includes(ext)) return null;
  const data = Buffer.from(await file.arrayBuffer());
  if (!data.subarray(0, 4).toString('hex').startsWith(MAGIC[ext])) return null;
  const name = `${crypto.randomUUID()}.${ext}`;
  await fs.writeFile(`storage/${dir}/${name}`, data);
  return name;
}

export async function register(form) {
  const name = text(form, 'name', 100), email = text(form, 'email', 150).toLowerCase(),
    phone = text(form, 'phone', 20), password = String(form.get('password') ?? ''), role = text(form, 'role', 10);
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || !/^\+?\d{9,15}$/.test(phone) || password.length < 8 || !['tenant', 'landlord', 'agent'].includes(role))
    go('/register', 'Check your details: valid email, phone digits only and a password of at least 8 characters');
  if (await one('SELECT id FROM users WHERE email=?', [email])) go('/register', 'That email is already registered');
  const r = await query('INSERT INTO users (name,email,phone,password_hash,role) VALUES (?,?,?,?,?)',
    [name, email, phone, await bcrypt.hash(password, 10), role]);
  await startSession(r.insertId);
  go(homeFor({ role }), 'Welcome to RentSure');
}

export async function login(form) {
  const user = await one('SELECT * FROM users WHERE email=?', [text(form, 'email', 150).toLowerCase()]);
  if (!user || !(await bcrypt.compare(String(form.get('password') ?? ''), user.password_hash))) go('/login', 'Wrong email or password');
  if (user.status === 'suspended') go('/login', 'This account is suspended. Contact the administrator');
  await startSession(user.id);
  redirect(homeFor(user));
}

export async function logout() {
  await endSession();
  redirect('/');
}

export async function submitVerification(form) {
  const user = await requireRole('landlord', 'agent');
  const current = await latestVerification(user.id);
  if (current && current.status !== 'rejected') go('/landlord', 'You already have a submission');
  const allowed = ['jpg', 'png', 'pdf'];
  const idFile = await save(form.get('id_file'), 'docs', allowed);
  const authFile = await save(form.get('authority_file'), 'docs', allowed);
  if (!idFile || !authFile) go('/landlord', 'Upload both documents as JPG, PNG or PDF, up to 4 MB each');
  await query('INSERT INTO verifications (user_id,id_file,authority_file) VALUES (?,?,?)', [user.id, idFile, authFile]);
  go('/landlord', 'Documents submitted. An administrator will review them');
}

export async function saveListing(form) {
  const user = await requireRole('landlord', 'agent');
  if ((await latestVerification(user.id))?.status !== 'approved') go('/landlord', 'Your account must be verified before you can list');
  const id = Number(form.get('id')) || 0;
  const back = id ? `/landlord/listings/${id}` : '/landlord';
  const values = [text(form, 'title', 150), text(form, 'location', 80), Number(form.get('price')), Number(form.get('bedrooms')),
    text(form, 'features'), text(form, 'description', 2000)];
  const [title, location, price, bedrooms, , description] = values;
  if (!title || !location || !description || !Number.isInteger(price) || price < 500 || price > 10000000 || !Number.isInteger(bedrooms) || bedrooms < 0 || bedrooms > 20)
    go(back, 'Fill in every field with a sensible rent and number of bedrooms');
  const upload = form.get('photo');
  const photo = await save(upload, 'photos', ['jpg', 'png', 'webp']);
  if (upload?.size && !photo) go(back, 'The photo must be a JPG, PNG or WEBP up to 4 MB');
  if (id) {
    await query('UPDATE properties SET title=?,location=?,price=?,bedrooms=?,features=?,description=?,photo=COALESCE(?,photo) WHERE id=? AND owner_id=?',
      [...values, photo, id, user.id]);
  } else {
    await query('INSERT INTO properties (title,location,price,bedrooms,features,description,photo,owner_id) VALUES (?,?,?,?,?,?,?,?)', [...values, photo, user.id]);
  }
  go('/landlord', id ? 'Listing updated' : 'Listing published');
}

export async function removeListing(form) {
  const user = await requireRole('landlord', 'agent');
  await query("UPDATE properties SET status='removed' WHERE id=? AND owner_id=?", [Number(form.get('id')), user.id]);
  go('/landlord', 'Listing removed');
}

const visibleProperty = (id) =>
  one(`SELECT p.id,p.owner_id FROM properties p JOIN users u ON u.id=p.owner_id WHERE p.id=? AND ${VISIBLE}`, [id]);

export async function releaseContact(form) {
  const user = await requireRole('tenant');
  const property = await visibleProperty(Number(form.get('id')));
  if (!property) go('/listings', 'That listing is not available');
  await query('INSERT IGNORE INTO contact_releases (tenant_id,property_id) VALUES (?,?)', [user.id, property.id]);
  go(`/listings/${property.id}`, 'Contact released and recorded');
}

export async function rate(form) {
  const user = await requireRole('tenant', 'landlord', 'agent');
  const ratee = Number(form.get('ratee'));
  const stars = Number(form.get('stars'));
  const back = text(form, 'back', 100);
  const path = /^\/(listings\/\d+|landlord)$/.test(back) ? back : homeFor(user);
  // Rating is allowed only between a tenant and an advertiser linked by a contact release.
  const [tenantId, advertiserId] = user.role === 'tenant' ? [user.id, ratee] : [ratee, user.id];
  const linked = await one('SELECT 1 AS ok FROM contact_releases c JOIN properties p ON p.id=c.property_id WHERE c.tenant_id=? AND p.owner_id=?', [tenantId, advertiserId]);
  if (!linked || !Number.isInteger(stars) || stars < 1 || stars > 5) go(path, 'You can only rate after a contact release');
  await query('INSERT INTO ratings (rater_id,ratee_id,stars,comment) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE stars=VALUES(stars), comment=VALUES(comment)',
    [user.id, ratee, stars, text(form, 'comment', 500)]);
  go(path, 'Rating saved');
}

export async function report(form) {
  const user = await requireRole('tenant');
  const property = await visibleProperty(Number(form.get('id')));
  if (!property) go('/listings', 'That listing is not available');
  const reason = text(form, 'reason', 500);
  if (reason.length < 10) go(`/listings/${property.id}`, 'Describe the problem in at least 10 characters');
  await query('INSERT INTO reports (reporter_id,property_id,reason) VALUES (?,?,?)', [user.id, property.id, reason]);
  go(`/listings/${property.id}`, 'Report sent to the administrator');
}

export async function reviewVerification(form) {
  const admin = await requireRole('admin');
  const status = form.get('decision') === 'approved' ? 'approved' : 'rejected';
  await query("UPDATE verifications SET status=?, note=?, reviewed_by=?, reviewed_at=NOW() WHERE id=? AND status='pending'",
    [status, text(form, 'note') || null, admin.id, Number(form.get('id'))]);
  go('/admin', `Verification ${status}`);
}

export async function setUserStatus(form) {
  await requireRole('admin');
  const status = form.get('status') === 'suspended' ? 'suspended' : 'active';
  await query("UPDATE users SET status=? WHERE id=? AND role<>'admin'", [status, Number(form.get('id'))]);
  go('/admin', status === 'suspended' ? 'Account suspended. Its listings are now hidden' : 'Account restored');
}

export async function closeReport(form) {
  await requireRole('admin');
  const status = form.get('decision') === 'resolved' ? 'resolved' : 'dismissed';
  await query('UPDATE reports SET status=? WHERE id=?', [status, Number(form.get('id'))]);
  go('/admin', `Report ${status}`);
}
