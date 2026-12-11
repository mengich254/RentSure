'use client';
import { useSearchParams } from 'next/navigation';

export default function Flash() {
  const msg = useSearchParams().get('msg');
  return msg ? <p className="flash" role="status">{msg}</p> : null;
}
