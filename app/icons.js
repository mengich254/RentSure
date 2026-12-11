const paths = {
  shield: <><path d="M12 3 4 6v6c0 4.500 3.400 7.900 8 9 4.600-1.100 8-4.500 8-9V6z" /><path d="m8.500 12 2.500 2.500 4.500-5" /></>,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  star: <path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.900 6.600 19.800l1.100-6.100-4.500-4.300 6.100-.800z" />,
  check: <path d="m5 13 4 4L19 7" />,
  pin: <><path d="M12 21s7-6.2 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z" /><circle cx="12" cy="9.500" r="2.500" /></>,
  bed: <path d="M3 18V6m0 8h18v4m0-4v-2a3 3 0 0 0-3-3h-7v5M7 11.500h.01" />,
};

export default function Icon({ name, size = 18, className = '' }) {
  return (
    <svg className={`icon ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
  );
}
