import Link from 'next/link';
import { money } from '@/lib/listings';
import Icon from './icons';

export function Card({ p }) {
  return (
    <Link href={`/listings/${p.id}`} className="card home">
      <img src={`/photos/${p.photo ?? 'none'}`} alt="" />
      <div>
        <span className="badge ok seal"><Icon name="shield" size={14} /> Verified advertiser</span>
        <h3>{p.title}</h3>
        <p className="muted meta"><span><Icon name="pin" size={15} /> {p.location}</span><span><Icon name="bed" size={15} /> {p.bedrooms ? `${p.bedrooms} bedroom` : 'Studio / single'}</span></p>
        <p className="muted blurb">{p.description}</p>
        <p className="price">{money(p.price)} <small>/ month</small></p>
      </div>
    </Link>
  );
}

export const Stars = () => (
  <select name="stars" defaultValue="5" aria-label="Stars">
    {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'star' : 'stars'}</option>)}
  </select>
);

export const Badge = ({ status }) => <span className={`badge ${['approved', 'active', 'resolved', 'available'].includes(status) ? 'ok' : status === 'pending' || status === 'open' ? 'wait' : 'bad'}`}>{status}</span>;
