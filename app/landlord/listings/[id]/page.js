import { notFound } from 'next/navigation';
import { one } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import ListingForm from '../../ListingForm';

export default async function Edit({ params }) {
  const user = await requireRole('landlord', 'agent');
  const { id } = await params;
  const p = await one("SELECT * FROM properties WHERE id=? AND owner_id=? AND status='available'", [Number(id) || 0, user.id]);
  if (!p) notFound();
  return <ListingForm p={p} />;
}
