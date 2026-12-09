import { useEffect, useRef } from 'react';

/**
 * Single requestAnimationFrame loop that automatically pauses when:
 * - `paused` prop is true
 * - `reducedMotion` is true (draws one static frame at t = 0)
 * - `document.hidden` is true (tab backgrounded)
 * - `targetRef` is outside the viewport (via IntersectionObserver)
 */
export function useAnimationLoop(targetRef, onFrame, { paused = false, reducedMotion = false } = {}) {
  const onFrameRef = useRef(onFrame);
  onFrameRef.current = onFrame;

  useEffect(() => {
    const el = targetRef.current;
    if (!el) return undefined;

    if (reducedMotion) {
      onFrameRef.current(0, 0);
      return undefined;
    }

    if (paused) return undefined;

    let raf = 0;
    let running = false;
    let onScreen = true;
    let last = performance.now();
    let elapsed = 0;

    const loop = (now) => {
      if (!running) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      elapsed += dt;
      onFrameRef.current(elapsed, dt);
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };

    const stop = () => {
      if (!running) return;
      running = false;
      cancelAnimationFrame(raf);
    };

    const sync = () => {
      if (onScreen && !document.hidden) start();
      else stop();
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        sync();
      },
      { threshold: 0.01 },
    );
    io.observe(el);
    document.addEventListener('visibilitychange', sync);
    sync();

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, [targetRef, paused, reducedMotion]);
}
