import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { duration, ease } from './tokens';

/** Route enter. Opacity + a small rise; no exit, so navigation never waits. */
export function PageTransition({ routeKey, children, y = 8 }) {
  return (
    <m.div
      key={routeKey}
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0, transition: { duration: duration.page, ease: ease.reveal } }}
    >
      {children}
    </m.div>
  );
}

/** Cross-fade between keyed panels (tab content). */
export function SwapPanel({ panelKey, children, y = 10 }) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <m.div
        key={panelKey}
        initial={reduce ? false : { opacity: 0, y }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduce ? 0 : duration.app, ease: ease.reveal }}
      >
        {children}
      </m.div>
    </AnimatePresence>
  );
}

/** Height + fade disclosure (accordions, expandable rows). */
export function Collapse({ open, id, children }) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <m.div
          id={id}
          role="region"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.32, ease: ease.reveal }}
          style={{ overflow: 'hidden' }}
        >
          {children}
        </m.div>
      )}
    </AnimatePresence>
  );
}
