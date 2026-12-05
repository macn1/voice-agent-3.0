import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';

export { useReducedMotion };

export function useMediaQuery(query) {
  return useSyncExternalStore(
    (notify) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', notify);
      return () => mql.removeEventListener('change', notify);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** { seen, live } for CSS entrances and for pausing loops: data-seen / data-live. */
export function useInViewFlags(ref, seenAt = 0.2) {
  const [flags, setFlags] = useState({ seen: false, live: false });
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => setFlags((f) => ({ live: e.isIntersecting, seen: f.seen || e.intersectionRatio >= seenAt })), {
      threshold: [0, seenAt],
    });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, seenAt]);
  return flags;
}

/**
 * Auto-advancing index while on screen. Returns [ref, index, select, stop].
 * select() ends autoplay (user took over). Reduced motion: no autoplay.
 */
export function useStepper(count, { interval = 1600, start = 0, loop = true } = {}) {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '-15% 0px' });
  const reduce = useReducedMotion();
  const [i, setI] = useState(start);
  const [stopped, setStopped] = useState(false);
  useEffect(() => {
    if (!inView || stopped || reduce) return undefined;
    const t = setInterval(() => setI((n) => (n + 1 < count ? n + 1 : loop ? 0 : n)), interval);
    return () => clearInterval(t);
  }, [inView, stopped, reduce, count, interval, loop]);
  return [
    ref,
    i,
    (n) => {
      setStopped(true);
      setI(n);
    },
    () => setStopped(true),
  ];
}
