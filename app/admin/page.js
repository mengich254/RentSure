import Submit from '../Submit';
import Link from 'next/link';
import { query } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { money, when } from '@/lib/listings';
import { reviewVerification, setUserStatus, closeReport } from '../actions';
import { Badge } from '../ui';

const Suspend = ({ id, status }) => (
  <form action={setUserStatus}>
    <input type="hidden" name="id" value={id} />
    <input type="hidden" name="status" value={status === 'active' ? 'suspended' : 'active'} />
    <Submit className={status === 'active' ? 'danger' : ''}>{status === 'active' ? 'Suspend' : 'Restore'}</Submit>
  </form>
);

export default async function Admin() {
  await requireRole('admin');
  const pending = await query("SELECT v.*, u.name, u.role, u.email FROM verifications v JOIN users u ON u.id=v.user_id WHERE v.status='pending' ORDER BY v.id");
  const reports = await query(`SELECT r.*, p.title, o.id AS owner_id, o.name AS owner_name, o.status AS owner_status, t.name AS reporter
    FROM reports r JOIN properties p ON p.id=r.property_id JOIN users o ON o.id=p.owner_id JOIN users t ON t.id=r.reporter_id ORDER BY r.status='open' DESC, r.id DESC`);
  const users = await query("SELECT id,name,email,role,status FROM users WHERE role<>'admin' ORDER BY role, name");
  const homes = await query('SELECT p.id,p.title,p.price,p.status,u.name FROM properties p JOIN users u ON u.id=p.owner_id ORDER BY p.id DESC');
  const log = await query(`SELECT c.released_at, t.name AS tenant, p.title, o.name AS owner
    FROM contact_releases c JOIN users t ON t.id=c.tenant_id JOIN properties p ON p.id=c.property_id JOIN users o ON o.id=p.owner_id ORDER BY c.id DESC`);
  const stats = [['Users', users.length], ['Listings', homes.filter((h) => h.status === 'available').length], ['Awaiting verification', pending.length], ['Open reports', reports.filter((r) => r.status === 'open').length], ['Contact releases', log.length]];
  return (
    <>
      <h1>Administrator</h1>
      <div className="grid stats">{stats.map(([k, n]) => <div key={k} className="card"><strong>{n}</strong><span className="muted">{k}</span></div>)}</div>

      <div className="card">
        <h2>Verification requests</h2>
        {!pending.length && <p className="muted">Nothing waiting.</p>}
        {pending.map((v) => (
          <div key={v.id} className="request">
            <p><strong>{v.name}</strong> ({v.role}) · {v.email}</p>
            <p><a href={`/documents/${v.id_file}`} target="_blank">Open ID</a> · <a href={`/documents/${v.authority_file}`} target="_blank">Open ownership / authority document</a></p>
            <form action={reviewVerification} className="actions">
              <input type="hidden" name="id" value={v.id} />
              <input name="note" placeholder="Reason (if rejecting)" />
              <Submit name="decision" value="approved">Approve</Submit>
              <Submit name="decision" value="rejected" className="danger">Reject</Submit>
            </form>
          </div>
        ))}
      </div>

      <div className="card">
        <h2>Reports</h2>
        <table><thead><tr><th>Listing</th><th>Problem</th><th>Status</th><th>Action</th></tr></thead><tbody>
          {reports.map((r) => (
            <tr key={r.id}>
              <td><Link href={`/listings/${r.property_id}`}>{r.title}</Link><br /><small className="muted">{r.owner_name} ({r.owner_status})</small></td>
              <td>{r.reason}<br /><small className="muted">by {r.reporter}, {when(r.created_at)}</small></td>
              <td><Badge status={r.status} /></td>
              <td className="actions">
                {r.status === 'open' && (
                  <form action={closeReport} className="actions"><input type="hidden" name="id" value={r.id} />
                    <Submit name="decision" value="resolved">Resolve</Submit><Submit name="decision" value="dismissed" className="ghost dark">Dismiss</Submit></form>
                )}
                <Suspend id={r.owner_id} status={r.owner_status} />
              </td>
            </tr>
          ))}
          {!reports.length && <tr><td colSpan="4">No reports.</td></tr>}
        </tbody></table>
      </div>

      <div className="card">
        <h2>Accounts</h2>
        <table><tbody>{users.map((u) => (
          <tr key={u.id}><td>{u.name}<br /><small className="muted">{u.email}</small></td><td>{u.role}</td><td><Badge status={u.status} /></td><td><Suspend id={u.id} status={u.status} /></td></tr>
        ))}</tbody></table>
      </div>

      <div className="card">
        <h2>Contact-release log</h2>
        <table><thead><tr><th>When</th><th>Tenant</th><th>Property</th><th>Advertiser</th></tr></thead><tbody>
          {log.map((l, i) => <tr key={i}><td>{when(l.released_at)}</td><td>{l.tenant}</td><td>{l.title}</td><td>{l.owner}</td></tr>)}
        </tbody></table>
      </div>

      <div className="card">
        <h2>All listings</h2>
        <table><tbody>{homes.map((h) => <tr key={h.id}><td>{h.title}</td><td>{h.name}</td><td>{money(h.price)}</td><td><Badge status={h.status} /></td></tr>)}</tbody></table>
      </div>
    </>
  );
}
