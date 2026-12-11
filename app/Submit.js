'use client';
import { useFormStatus } from 'react-dom';

export default function Submit({ className = '', children, ...props }) {
  const { pending, data } = useFormStatus();
  // With two buttons in one form (approve / reject), only the pressed one spins.
  const mine = pending && (!props.name || data?.get(props.name) === props.value);
  return (
    <button {...props} className={`${className} ${mine ? 'busy' : ''}`.trim() || undefined} disabled={pending} aria-busy={mine}>
      {children}
    </button>
  );
}
