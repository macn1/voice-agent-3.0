import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const OPEN_DELAY = 150;
const CLOSE_DELAY = 100;
const WIDTH = 280;
const GAP = 8;

/**
 * Hover / focus / tap popover shared by the Language and Campaigns cells.
 * Rendered in a portal (the table never clips it) and flips above the trigger near the
 * bottom of the screen. `trigger` receives the props a real <button> must spread.
 * Clicks inside are stopped here so they never reach the table row.
 */
export function CellPopover({ trigger, label, children }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const wrap = useRef(null);
  const pop = useRef(null);
  const timer = useRef(0);

  const schedule = useCallback((next, delay) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(next), delay);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return undefined;
    }
    const place = () => {
      const el = wrap.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const w = Math.min(WIDTH, window.innerWidth - 24);
      const h = pop.current?.offsetHeight ?? 0;
      const left = Math.max(12, Math.min(r.left, window.innerWidth - w - 12));
      const below = r.bottom + GAP;
      const flip = below + h > window.innerHeight - 12 && r.top - GAP - h > 12;
      setPos({ left, top: flip ? r.top - GAP - h : below, width: w });
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const onDown = (e) => {
      if (!wrap.current?.contains(e.target) && !pop.current?.contains(e.target)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onDown);
    window.addEventListener('touchstart', onDown, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('touchstart', onDown);
    };
  }, [open]);

  const hoverIn = () => schedule(true, OPEN_DELAY);
  const hoverOut = () => schedule(false, CLOSE_DELAY);

  const triggerProps = {
    'aria-haspopup': 'dialog',
    'aria-expanded': open,
    'aria-controls': open ? id : undefined,
    onClick: () => {
      clearTimeout(timer.current);
      setOpen((o) => !o);
    },
  };

  return (
    <div
      ref={wrap}
      className="cell-pop-wrap"
      onMouseEnter={hoverIn}
      onMouseLeave={hoverOut}
      onFocus={() => schedule(true, 0)}
      onBlur={(e) => {
        if (!wrap.current?.contains(e.relatedTarget) && !pop.current?.contains(e.relatedTarget)) schedule(false, CLOSE_DELAY);
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {trigger(triggerProps)}
      {open &&
        createPortal(
          <div
            ref={pop}
            id={id}
            role="dialog"
            aria-label={label}
            className="cell-pop"
            style={{ left: pos?.left ?? 0, top: pos?.top ?? 0, width: pos?.width ?? WIDTH, visibility: pos ? 'visible' : 'hidden' }}
            onMouseEnter={hoverIn}
            onMouseLeave={hoverOut}
            onClick={(e) => e.stopPropagation()}
          >
            {children({ close: () => setOpen(false) })}
          </div>,
          document.body,
        )}
    </div>
  );
}
