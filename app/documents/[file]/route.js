import fs from 'node:fs/promises';
import { one } from '@/lib/db';
import { currentUser } from '@/lib/auth';

const TYPES = { jpg: 'image/jpeg', png: 'image/png', pdf: 'application/pdf', svg: 'image/svg+xml' };

// Verification documents: administrator or the person who uploaded them, nobody else.
export async function GET(_req, { params }) {
  const { file } = await params;
  const user = await currentUser();
  const row = user && await one('SELECT user_id FROM verifications WHERE id_file=? OR authority_file=?', [file, file]);
  if (!row || (user.role !== 'admin' && user.id !== row.user_id)) return new Response('Not allowed', { status: 403 });
  return new Response(await fs.readFile(`storage/docs/${file}`), {
    headers: { 'Content-Type': TYPES[file.split('.').pop()], 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}
