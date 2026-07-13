import {useEffect, useRef} from 'react';

const VISIBLE_MS = 1200;
const LEAVE_MS = 600;

/**
 * Full-screen branded loader shown once on initial document load.
 * Mounted from the root App component (not Layout), so client-side route
 * changes never re-trigger it — only a fresh page load does.
 *
 * Purely imperative (ref + direct DOM mutation, no React state): a state
 * update at the app root would re-render the whole tree, which can race a
 * still-hydrating nested Suspense/Await boundary and break hydration.
 */
export function Preloader() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.style.display = 'none';
      return;
    }

    const leaveTimer = setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-0.75rem)';
      el.style.pointerEvents = 'none';
    }, VISIBLE_MS);

    const unmountTimer = setTimeout(() => {
      el.style.display = 'none';
    }, VISIBLE_MS + LEAVE_MS);

    return () => {
      clearTimeout(leaveTimer);
      clearTimeout(unmountTimer);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-5 bg-ink opacity-100 transition-[opacity,transform] duration-500 ease-in-out"
    >
      <div className="overflow-hidden">
        <span className="block animate-preloader-word font-display text-3xl font-extrabold tracking-tight text-cream sm:text-4xl">
          mishmash
        </span>
      </div>
      <div className="h-[2px] w-40 overflow-hidden rounded-full bg-cream/15">
        <div className="h-full w-full origin-left animate-preloader-bar rounded-full bg-clay" />
      </div>
    </div>
  );
}
