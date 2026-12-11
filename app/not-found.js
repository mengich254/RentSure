import Link from 'next/link';

export default function NotFound() {
  return <div className="card narrow"><h1>Not available</h1><p>This page or listing is not available.</p><Link href="/listings">Browse verified homes</Link></div>;
}
