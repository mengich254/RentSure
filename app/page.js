import fs from 'node:fs';
import Link from 'next/link';
import { query, one } from '@/lib/db';
import { VISIBLE, money } from '@/lib/listings';
import Icon from './icons';

export const dynamic = 'force-dynamic';

const FROM = `FROM properties p JOIN users u ON u.id=p.owner_id WHERE ${VISIBLE}`;
const steps = [
  ['shield', 'Advertisers prove who they are', 'A landlord or agent uploads an ID and proof of ownership or authority to let.'],
  ['check', 'An administrator checks', 'Nothing is published until the documents are approved.'],
  ['pin', 'You search verified homes', 'Filter by neighbourhood, rent, bedrooms and features.'],
  ['lock', 'You ask for the contact', 'The number is shown to you once you log in, and the release is recorded.'],
  ['star', 'Both sides are rated', 'Ratings, reports and suspension keep everyone honest.'],
];
const faqs = [
  ['Does it cost anything to get a contact?', 'This first version takes no payments. Never send a viewing fee to someone before you have seen the house.'],
  ['What does the verified badge mean?', 'An administrator has checked the advertiser\u2019s identification and their proof of ownership or authority to let. It is a document check, not a land-registry search.'],
  ['Who can see my phone number?', 'An advertiser sees your details only after you ask for their contact.'],
  ['What if a listing is wrong?', 'Send a report from the listing page. The administrator can suspend the account, which hides all its homes.'],
];

export default async function Home() {
  const homes = await query(`SELECT p.*, u.name AS owner_name ${FROM} ORDER BY p.price DESC`);
  const advertisers = await one(`SELECT COUNT(DISTINCT p.owner_id) AS n ${FROM}`);
  const releases = await one('SELECT COUNT(*) AS n FROM contact_releases');
  const areas = [...new Map(homes.map((h) => [h.location, h])).values()];
  const reviews = await query(`SELECT r.stars, r.comment, t.name AS tenant, o.name AS owner FROM ratings r
    JOIN users t ON t.id=r.rater_id JOIN users o ON o.id=r.ratee_id WHERE t.role='tenant' AND r.comment<>'' ORDER BY r.id DESC LIMIT 3`);
  const hero = ['jpg', 'png', 'webp'].find((e) => fs.existsSync(`storage/photos/hero.${e}`));
  const stats = [[homes.length, 'verified homes'], [advertisers.n, 'verified advertisers'], [areas.length, 'neighbourhoods'], [releases.n, 'contacts released']];
  return (
    <div className="home-page">
      <section className="stage">
        {hero && <img src={`/photos/hero.${hero}`} alt="" className="stage-bg" />}
        <div className="wrap stage-in">
          <h1>{'Find a home from someone who is verified'.split(' ').map((w, i) => <span key={i} style={{ '--i': i }}>{w} </span>)}</h1>
          <p>Every landlord and agent on RentSure is checked before a listing goes live, so you stop paying people who do not own the house.</p>
          <form action="/listings" className="search">
            <input name="location" placeholder="Where? e.g. Milimani" aria-label="Location" />
            <input name="max" type="number" min="0" placeholder="Maximum rent (KES)" aria-label="Maximum rent in shillings" />
            <button>Search homes</button>
          </form>
          <ul className="proof">
            <li><Icon name="check" /> Identity checked</li>
            <li><Icon name="check" /> Authority to let checked</li>
            <li><Icon name="lock" /> Contact released on request</li>
          </ul>
        </div>
      </section>

      <dl className="counts">
        {stats.map(([n, label]) => <div key={label}><dt>{label}</dt><dd data-count={n}>{n}</dd></div>)}
      </dl>

      <div className="marquee" aria-hidden="true">
        <div>{[0, 1, 2, 3].flatMap((k) => areas.map((a) => <span key={`${k}${a.location}`}><Icon name="pin" /> {a.location}</span>))}</div>
      </div>

      <h2 className="big">Homes you can rent now</h2>
      <p className="lead">Each one belongs to an advertiser whose documents have been approved.</p>
      <div className="showcase">
        {homes.map((h) => (
          <article key={h.id} className="tile" data-reveal>
            <Link href={`/listings/${h.id}`} className="shot">
              <img src={`/photos/${h.photo ?? 'none'}`} alt={h.title} loading="lazy" />
              <span className="badge ok seal"><Icon name="shield" size={14} /> Verified</span>
              <strong>{money(h.price)} <small>/ month</small></strong>
            </Link>
            <div>
              <h3>{h.title}</h3>
              <p className="muted meta"><span><Icon name="pin" size={15} /> {h.location}</span><span><Icon name="bed" size={15} /> {h.bedrooms ? `${h.bedrooms} bedroom` : 'Studio / single'}</span></p>
              <p className="blurb">{h.description}</p>
              <p>{h.features.split(',').filter(Boolean).map((f) => <span key={f} className="chip">{f.trim()}</span>)}</p>
              <p className="by">Listed by {h.owner_name}</p>
              <Link href={`/listings/${h.id}`} className="btn">View this home</Link>
            </div>
          </article>
        ))}
      </div>

      <h2 className="big" id="how">How RentSure protects your search</h2>
      <ol className="path">
        {steps.map(([icon, title, text], i) => (
          <li key={title} data-reveal style={{ '--i': i }}><span><Icon name={icon} size={22} /></span><h3>{title}</h3><p>{text}</p></li>
        ))}
      </ol>

      <h2 className="big">Explore by neighbourhood</h2>
      <div className="areas">
        {areas.map((a) => (
          <Link key={a.location} href={`/listings?location=${encodeURIComponent(a.location)}`} data-reveal>
            <img src={`/photos/${a.photo ?? 'none'}`} alt="" loading="lazy" />
            <span>{a.location}<small>from {money(a.price)}</small></span>
          </Link>
        ))}
      </div>

      <section className="versus" id="safety">
        <div data-reveal>
          <h2>Searching the usual way</h2>
          <ul>
            <li>Listings priced too good to be true</li>
            <li>Viewing and agency fees paid upfront</li>
            <li>Imposters posing as agents or owners</li>
            <li>Units already taken once money is sent</li>
          </ul>
        </div>
        <div data-reveal className="good">
          <h2>Searching on RentSure</h2>
          <ul>
            <li><Icon name="check" /> Advertisers approved before publishing</li>
            <li><Icon name="check" /> Contacts released only to logged-in tenants</li>
            <li><Icon name="check" /> Every release recorded and traceable</li>
            <li><Icon name="check" /> Bad actors reported and suspended</li>
          </ul>
        </div>
      </section>

      {reviews.length > 0 && (
        <>
          <h2 className="big">What tenants say</h2>
          <div className="grid three">
            {reviews.map((r, i) => (
              <figure key={i} className="card quote" data-reveal>
                <span className="stars" role="img" aria-label={`${r.stars} out of 5`}>{Array.from({ length: r.stars }, (_, n) => <Icon key={n} name="star" />)}</span>
                <blockquote>{r.comment}</blockquote>
                <figcaption>{r.tenant}<small>about {r.owner}</small></figcaption>
              </figure>
            ))}
          </div>
        </>
      )}

      <h2 className="big">Questions people ask</h2>
      <div className="faq">
        {faqs.map(([q, a]) => <details key={q} data-reveal><summary>{q}</summary><p>{a}</p></details>)}
      </div>

      <section className="cta" data-reveal>
        <div>
          <h2>Do you let houses?</h2>
          <p>Get verified once, list your homes and hear from tenants who are serious.</p>
        </div>
        <Link href="/register" className="btn">Get verified</Link>
      </section>
    </div>
  );
}
