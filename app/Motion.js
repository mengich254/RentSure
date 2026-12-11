'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// Scroll reveal and counting numbers. Without JavaScript everything is simply visible.
export default function Motion() {
  const path = usePathname();
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const seen = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        seen.unobserve(target);
        target.classList.remove('waiting');
        const end = Number(target.dataset.count);
        if (!end) continue;
        const start = performance.now();
        const step = (now) => {
          const t = Math.min(1, (now - start) / 1200);
          target.textContent = Math.round(end * (1 - (1 - t) ** 3));
          if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    }, { threshold: 0.15 });
    document.querySelectorAll('[data-reveal], [data-count]').forEach((el) => {
      if (el.hasAttribute('data-reveal') && el.getBoundingClientRect().top > window.innerHeight) el.classList.add('waiting');
      seen.observe(el);
    });
    return () => seen.disconnect();
  }, [path]);
  return null;
}
