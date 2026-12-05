import { useEffect, useState } from 'react';
import { animate, m, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';

/** Typewriter: 22 ms per character (agent replies use 18). Reduced motion: full text. */
export function Typed({ text, speed = 22 }) {
  const reduce = useReducedMotion();
  const [state, setState] = useState({ text, n: 0 });
  if (state.text !== text) setState({ text, n: 0 });
  useEffect(() => {
    if (reduce) return undefined;
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setState({ text, n: i });
      if (i >= text.length) clearInterval(id);
    }, speed);
    return () => clearInterval(id);
  }, [text, speed, reduce]);
  return <>{reduce ? text : text.slice(0, state.n)}</>;
}

/** Words fade in one after another, like speech. */
export function Words({ text, delay = 0, step = 0.07 }) {
  const reduce = useReducedMotion();
  return (
    <>
      {text.split(' ').map((w, i) => (
        <m.span key={i} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: delay + i * step, duration: 0.2 }}>
          {w}{' '}
        </m.span>
      ))}
    </>
  );
}

/** Counting number. `to` must be numeric; `format` renders it (default: grouped integer). */
export function Counter({ to, format = (v) => Math.round(v).toLocaleString('en-US'), delay = 0, duration = 1.2 }) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(reduce ? to : 0);
  const text = useTransform(mv, format);
  useEffect(() => {
    if (reduce) {
      mv.set(to);
      return undefined;
    }
    const controls = animate(mv, to, { duration, delay, ease: 'easeOut' });
    return () => controls.stop();
  }, [to, reduce, delay, duration, mv]);
  return <m.span>{text}</m.span>;
}
