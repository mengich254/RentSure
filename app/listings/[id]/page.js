import Submit from '../../Submit';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { query, one } from '@/lib/db';
import { currentUser } from '@/lib/auth';
import { VISIBLE, money, when } from '@/lib/listings';
import { releaseContact, rate, report } from '../../actions';
import { Stars } from '../../ui';
import Icon from '../../icons';

export default async function Listing({ params }) {
  const { id } = await params;
  // Phone and email are deliberately not selected here.
  const p = await one(`SELECT p.*, u.name AS owner_name, u.role AS owner_role FROM properties p JOIN users u ON u.id=p.owner_id WHERE p.id=? AND ${VISIBLE}`, [Number(id) || 0]);
  if (!p) notFound();
  const user = await currentUser();
  const contact = user?.role === 'tenant' ? await one(
    `SELECT u.phone, u.email, c.released_at FROM contact_releases c JOIN properties p ON p.id=c.property_id JOIN users u ON u.id=p.owner_id WHERE c.tenant_id=? AND c.property_id=?`,
    [user.id, p.id]) : null;
  const ratings = await query('SELECT r.stars, r.comment, u.name FROM ratings r JOIN users u ON u.id=r.rater_id WHERE r.ratee_id=? ORDER BY r.id DESC', [p.owner_id]);
  const average = ratings.length ? (ratings.reduce((s, r) => s + r.stars, 0) / ratings.length).toFixed(1) : null;
  return (
    <div className="grid detail">
      <article className="card">
        <img src={`/photos/${p.photo ?? 'none'}`} alt="" className="wide" />
        <h1>{p.title}</h1>
        <p className="price">{money(p.price)} <small>/ month</small></p>
        <p className="muted">{p.location}, Kisumu · {p.bedrooms ? `${p.bedrooms} bedroom` : 'Studio / single'}</p>
        <h2>About this home</h2>
        <p className="about">{p.description}</p>
        <h2>Details</h2>
        <dl className="facts">
          <div><dt>Neighbourhood</dt><dd>{p.location}, Kisumu</dd></div>
          <div><dt>Bedrooms</dt><dd>{p.bedrooms || 'Studio / single'}</dd></div>
          <div><dt>Rent per month</dt><dd>{money(p.price)}</dd></div>
          <div><dt>Listed by</dt><dd>Verified {p.owner_role}</dd></div>
        </dl>
        <h2>Features</h2>
        <p>{p.features.split(',').filter(Boolean).map((f) => <span key={f} className="chip">{f.trim()}</span>)}</p>
        <h2>Before you pay anything</h2>
        <ul className="tips">
          <li>View the house in person first.</li>
          <li>Do not pay a viewing fee to hold a house you have not seen.</li>
          <li>Ask for a written agreement and a receipt for every payment.</li>
          <li>Report the listing here if anything does not match.</li>
        </ul>
      </article>
      <aside>
        <div className="card">
          <span className="badge ok seal"><Icon name="shield" size={14} /> Verified {p.owner_role}</span>
          <h3>{p.owner_name}</h3>
          <p className="rating">{average ? <><Icon name="star" /> {average} from {ratings.length} rating(s)</> : 'No ratings yet'}</p>
          {!user && <p><Link href="/login" className="btn">Log in to get contact</Link></p>}
          {user?.role === 'tenant' && !contact && (
            <form action={releaseContact}>
              <input type="hidden" name="id" value={p.id} />
              <Submit>Get contact</Submit>
              <p className="muted">Your request will be recorded.</p>
            </form>
          )}
          {contact && (
            <div className="contact">
              <p><strong>Phone:</strong> {contact.phone}<br /><strong>Email:</strong> {contact.email}</p>
              <p className="muted">Released {when(contact.released_at)} and logged.</p>
            </div>
          )}
        </div>
        {contact && (
          <form action={rate} className="card">
            <h3>Rate this advertiser</h3>
            <input type="hidden" name="ratee" value={p.owner_id} />
            <input type="hidden" name="back" value={`/listings/${p.id}`} />
            <Stars />
            <input name="comment" placeholder="Short comment" maxLength="500" />
            <Submit>Save rating</Submit>
          </form>
        )}
        {user?.role === 'tenant' && (
          <form action={report} className="card">
            <h3>Report a problem</h3>
            <input type="hidden" name="id" value={p.id} />
            <textarea name="reason" rows="3" placeholder="What is wrong with this listing?" required minLength="10" />
            <Submit className="danger">Send report</Submit>
          </form>
        )}
        {ratings.length > 0 && (
          <div className="card">
            <h3>Reviews</h3>
            {ratings.map((r, i) => <p key={i}><span className="stars" role="img" aria-label={`${r.stars} out of 5`}>{Array.from({ length: r.stars }, (_, n) => <Icon key={n} name="star" size={15} />)}</span> {r.comment}<br /><small className="muted">{r.name}</small></p>)}
          </div>
        )}
      </aside>
    </div>
  );
}
