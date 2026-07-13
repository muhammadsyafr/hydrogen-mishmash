import {useEffect, useRef} from 'react';

/**
 * Scroll-reveal wrapper. Content renders visible by default (SSR/no-JS safe);
 * once mounted, JS hides it and fades/slides it in the first time it enters
 * the viewport, then stops watching. Reveals only once (not on every scroll
 * in/out) — toggling opacity/transform on many tiles repeatedly during a
 * single scroll gesture is what causes scroll jank. Respects
 * prefers-reduced-motion, and the setup is deferred to requestAnimationFrame
 * so it never mutates a node while a streamed Suspense/Await boundary is
 * still hydrating.
 */
export function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    ) {
      return;
    }

    let io: IntersectionObserver | undefined;

    const raf = requestAnimationFrame(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(24px)';

      const reveal = () => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      };

      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              reveal();
              io?.unobserve(entry.target);
            }
          }
        },
        {threshold: 0.12, rootMargin: '0px 0px -8% 0px'},
      );
      io.observe(el);

      // Safety net: never leave content permanently hidden.
      setTimeout(reveal, 1600);
    });

    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      style={delay ? {transitionDelay: `${delay}ms`} : undefined}
      className={`transition-[opacity,transform] duration-700 ease-out ${className}`}
    >
      {children}
    </div>
  );
}
