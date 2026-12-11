import Submit from './Submit';
import Link from 'next/link';
import './globals.css';
import { currentUser, homeFor } from '@/lib/auth';
import { logout } from './actions';
import Flash from './Flash';
import Motion from './Motion';
import { Suspense } from 'react';

export const metadata = { title: 'RentSure · Verified rentals', description: 'Verified rental listings in Kisumu' };

export default async function Layout({ children }) {
  const user = await currentUser();
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/" className="brand">Rent<span>Sure</span></Link>
          <nav>
            <Link href="/listings">Browse homes</Link>
            {user ? (
              <>
                {user.role !== 'tenant' && <Link href={homeFor(user)}>Dashboard</Link>}
                <span className="who">{user.name} · {user.role}</span>
                <form action={logout}><Submit className="ghost">Log out</Submit></form>
              </>
            ) : (
              <>
                <Link href="/login">Log in</Link>
                <Link href="/register" className="btn">Register</Link>
              </>
            )}
          </nav>
        </header>
        <main>
          <Suspense><Flash /></Suspense>
          <Motion />
          {children}
        </main>
        <footer>
          <div className="foot">
            <div><span className="brand">Rent<span>Sure</span></span><p>Verified rental listings, landlord checks and controlled contact release for Kisumu.</p></div>
            <div><h3>Tenants</h3><Link href="/listings">Browse homes</Link><Link href="/#how">How it works</Link><Link href="/#safety">Stay safe</Link></div>
            <div><h3>Landlords and agents</h3><Link href="/register">Get verified</Link><Link href="/login">Advertiser log in</Link></div>
            <div><h3>Neighbourhoods</h3>{['Milimani', 'Mamboleo', 'Riat Hills', 'Lolwe'].map((n) => <Link key={n} href={`/listings?location=${encodeURIComponent(n)}`}>{n}</Link>)}</div>
          </div>
          <p>RentSure · BSc IT project · Jesse Okal 25/09844 · Demonstration data only</p>
        </footer>
      </body>
    </html>
  );
}
