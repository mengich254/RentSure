import { query } from '@/lib/db';
import { VISIBLE } from '@/lib/listings';
import { Card } from '../ui';

export default async function Listings({ searchParams }) {
  const { location = '', min = '', max = '', beds = '', feature = '' } = await searchParams;
  const where = [VISIBLE], params = [];
  const add = (sql, v) => { where.push(sql); params.push(v); };
  if (location) add('p.location LIKE ?', `%${location}%`);
  if (Number(min)) add('p.price>=?', Number(min));
  if (Number(max)) add('p.price<=?', Number(max));
  if (beds !== '') add('p.bedrooms=?', Number(beds) || 0);
  if (feature) add('p.features LIKE ?', `%${feature}%`);
  const homes = await query(`SELECT p.* FROM properties p JOIN users u ON u.id=p.owner_id WHERE ${where.join(' AND ')} ORDER BY p.price`, params);
  return (
    <>
      <h1>Verified homes to rent</h1>
      <form className="card filters">
        <label>Location<input name="location" defaultValue={location} /></label>
        <label>Min rent<input name="min" type="number" min="0" defaultValue={min} /></label>
        <label>Max rent<input name="max" type="number" min="0" defaultValue={max} /></label>
        <label>Bedrooms
          <select name="beds" defaultValue={beds}>
            <option value="">Any</option><option value="0">Studio / single</option><option>1</option><option>2</option><option>3</option>
          </select>
        </label>
        <label>Feature
          <select name="feature" defaultValue={feature}>
            <option value="">Any</option>
            {['Water', 'Parking', 'Security', 'Wi-Fi', 'Balcony', 'Compound'].map((f) => <option key={f}>{f}</option>)}
          </select>
        </label>
        <button>Filter</button>
        <a href="/listings">Clear</a>
      </form>
      <p className="muted">{homes.length} home{homes.length === 1 ? '' : 's'} found</p>
      <div className="grid three">{homes.map((p) => <Card key={p.id} p={p} />)}</div>
    </>
  );
}
