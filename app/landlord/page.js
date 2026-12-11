import Submit from '../Submit';
import Link from 'next/link';
import { query } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { latestVerification, money, when } from '@/lib/listings';
import { submitVerification, removeListing, rate } from '../actions';
import { Badge, Stars } from '../ui';
import ListingForm from './ListingForm';

export default async function Landlord() {
  const user = await requireRole('landlord', 'agent');
  const v = await latestVerification(user.id);
  const homes = await query("SELECT * FROM properties WHERE owner_id=? AND status='available' ORDER BY id DESC", [user.id]);
  const enquiries = await query(
    `SELECT c.released_at, p.title, t.id AS tenant_id, t.name, t.phone,
       (SELECT ROUND(AVG(stars),1) FROM ratings WHERE ratee_id=t.id) AS average
     FROM contact_releases c JOIN properties p ON p.id=c.property_id JOIN users t ON t.id=c.tenant_id
     WHERE p.owner_id=? ORDER BY c.released_at DESC`, [user.id]);
  const mine = await query('SELECT ROUND(AVG(stars),1) AS average, COUNT(*) AS n FROM ratings WHERE ratee_id=?', [user.id]);
  return (
    <>
      <h1>Advertiser dashboard</h1>
      <div className="card">
        <h2>Verification {v ? <Badge status={v.status} /> : <Badge status="not submitted" />}</h2>
        {mine[0].n > 0 && <p>Your rating: {mine[0].average} out of 5, from {mine[0].n}</p>}
        {v && (
          <p><a href={`/documents/${v.id_file}`} target="_blank">View ID</a> · <a href={`/documents/${v.authority_file}`} target="_blank">View authority document</a></p>
        )}
        {v?.status === 'rejected' && v.note && <p>Reason: {v.note}</p>}
        {v?.status === 'pending' && <p>An administrator is reviewing your documents. You can list once approved.</p>}
        {(!v || v.status === 'rejected') && (
          <form action={submitVerification}>
            <label>National ID or passport<input type="file" name="id_file" accept="image/jpeg,image/png,application/pdf" required /></label>
            <label>Proof of ownership or authority to let<input type="file" name="authority_file" accept="image/jpeg,image/png,application/pdf" required /></label>
            <Submit>Submit for verification</Submit>
          </form>
        )}
      </div>
      {v?.status === 'approved' && (
        <>
          <ListingForm />
          <div className="card">
            <h2>Your listings</h2>
            <table><tbody>
              {homes.map((p) => (
                <tr key={p.id}>
                  <td><Link href={`/listings/${p.id}`}>{p.title}</Link></td><td>{p.location}</td><td>{money(p.price)}</td>
                  <td className="actions">
                    <Link href={`/landlord/listings/${p.id}`}>Edit</Link>
                    <form action={removeListing}><input type="hidden" name="id" value={p.id} /><Submit className="danger">Remove</Submit></form>
                  </td>
                </tr>
              ))}
              {!homes.length && <tr><td>No listings yet.</td></tr>}
            </tbody></table>
          </div>
        </>
      )}
      <div className="card">
        <h2>Tenants who obtained your contact</h2>
        <table>
          <thead><tr><th>Tenant</th><th>Property</th><th>When</th><th>Rate this tenant</th></tr></thead>
          <tbody>
            {enquiries.map((e, i) => (
              <tr key={i}>
                <td>{e.name}<br /><small className="muted">{e.phone}{e.average ? ` · rated ${e.average}/5` : ''}</small></td>
                <td>{e.title}</td><td>{when(e.released_at)}</td>
                <td>
                  <form action={rate} className="actions">
                    <input type="hidden" name="ratee" value={e.tenant_id} /><input type="hidden" name="back" value="/landlord" />
                    <Stars /><Submit>Rate</Submit>
                  </form>
                </td>
              </tr>
            ))}
            {!enquiries.length && <tr><td colSpan="4">No enquiries yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
