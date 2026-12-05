import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { m } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useReducedMotion } from '../../../components/motion';
import { ONBOARDING_ROUTE, SKIP_ROUTE, useOnboarding } from './OnboardingContext';
import { inStepRoutes, useOnboardingSteps } from './useOnboardingSteps';

const EASE = [0.22, 1, 0.36, 1];
const OPEN_INTENT = 180; // hover must last this long before the card opens
const CLOSE_DELAY = 250; // pointer/focus must be gone this long before it closes
const READY_AFTER = 260; // the card's buttons only take clicks once it is visibly open

/** Mounts the pill only while a step is open and the user is on that step's screens. */
export function SetupPillGate() {
  const { ctx } = useOnboarding();
  const { pathname } = useLocation();
  if (!ctx || pathname === ONBOARDING_ROUTE) return null;
  return <SetupPillInner key={ctx.stepId} ctx={ctx} pathname={pathname} />;
}

function Check({ reduce, size = 14 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <m.path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: reduce ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, delay: 0.15 }} />
    </svg>
  );
}

function SetupPillInner({ ctx, pathname }) {
  const { start, clear } = useOnboarding();
  const { steps, loading } = useOnboardingSteps();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [size, setSize] = useState({ wc: 0, ho: 0 });
  const wasDone = useRef(null);
  const root = useRef(null);
  const pill = useRef(null);
  const slim = useRef(null);
  const card = useRef(null);
  const timer = useRef(0);

  const step = steps.find((s) => s.id === ctx.stepId);
  const nextStep = steps.find((s) => !s.done && s.id !== ctx.stepId);
  const visible = !!step && inStepRoutes(step, pathname);
  const expanded = open || celebrate;

  const openAfter = useCallback((delay) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(true), delay);
  }, []);
  const closeSoon = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), CLOSE_DELAY);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  // The collapsed pill and the open card are each laid out at their final size; the container
  // animates between the two measured sizes, so nothing inside is ever squeezed.
  useLayoutEffect(() => {
    if (!visible) return undefined;
    const measure = () => setSize({ wc: (slim.current?.offsetWidth ?? 0) + 2, ho: (card.current?.offsetHeight ?? 0) + 2 });
    measure();
    const ro = new ResizeObserver(measure);
    if (slim.current) ro.observe(slim.current);
    if (card.current) ro.observe(card.current);
    return () => ro.disconnect();
  }, [visible, celebrate, ctx.title]);

  useEffect(() => {
    if (!expanded) {
      setReady(false);
      return undefined;
    }
    const t = setTimeout(() => setReady(true), reduce ? 0 : READY_AFTER);
    return () => clearTimeout(t);
  }, [expanded, reduce]);

  // Completion: only a done flag that flips while the pill is on screen counts as "just completed".
  useEffect(() => {
    if (loading || !step) return;
    if (wasDone.current === null) wasDone.current = !!step.done;
    else if (step.done && !wasDone.current) {
      wasDone.current = true;
      setCelebrate(true);
    }
  }, [loading, step]);

  useEffect(() => {
    if (!celebrate) return undefined;
    const t = setTimeout(() => setCelebrate(false), 6000);
    return () => clearTimeout(t);
  }, [celebrate]);

  // Touch: a tap outside the pill closes it.
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => !root.current?.contains(e.target) && setOpen(false);
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, [open]);

  if (!visible) return null;

  const next = celebrate && nextStep ? nextStep : null;
  const n = ctx.index + 1;
  const headline = celebrate ? `Step ${n} done` : ctx.title;

  return (
    <div className="setup-host" role="status" aria-label="Setup progress">
      <m.div
        ref={root}
        className={`setup-pill${expanded ? ' is-open' : ''}`}
        style={{ '--wc': `${size.wc}px`, '--ho': `${size.ho}px`, visibility: size.wc ? 'visible' : 'hidden' }}
        initial={{ opacity: 0, y: reduce ? 0 : -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, delay: 0.4, ease: EASE }}
        onMouseEnter={() => (open ? (clearTimeout(timer.current), setOpen(true)) : openAfter(OPEN_INTENT))}
        onMouseLeave={() => {
          // Keyboard focus keeps the card open; a leftover mouse click does not.
          if (pill.current?.querySelector(':focus-visible')) return;
          closeSoon();
        }}
        onPointerDown={(e) => e.pointerType === 'touch' && !open && (clearTimeout(timer.current), setOpen(true))}
        onFocus={() => (clearTimeout(timer.current), setOpen(true))}
        onBlur={(e) => !root.current?.contains(e.relatedTarget) && closeSoon()}
        onKeyDown={(e) => {
          if (e.key !== 'Escape') return;
          clearTimeout(timer.current);
          setOpen(false);
          setCelebrate(false);
        }}
      >
        <div ref={pill} className="setup-fill">
          <button ref={slim} type="button" className="setup-trigger" tabIndex={expanded ? -1 : 0} aria-expanded={expanded} aria-label={`Setup step ${n} of ${ctx.total}: ${ctx.title}`} onClick={() => (clearTimeout(timer.current), setOpen(true))}>
            <m.span key={celebrate ? 'done' : 'idle'} className="setup-badge" initial={{ scale: reduce ? 1 : 0.8 }} animate={{ scale: reduce ? 1 : [0.8, 1.12, 1] }} transition={{ duration: 0.4, delay: celebrate ? 0 : 0.5 }}>
              {celebrate ? <Check reduce={reduce} /> : n}
            </m.span>
            <span className="setup-title">{headline}</span>
          </button>
          <div ref={card} className="setup-card" inert={!ready}>
            <div className="setup-row st" style={{ '--d': '250ms' }}>
              <span className="setup-badge solid">{celebrate ? <Check reduce={reduce} size={13} /> : n}</span>
              <span className="setup-eyebrow">
                Step {n} of {ctx.total}
              </span>
            </div>
            <div className="setup-card-title st" style={{ '--d': '300ms' }}>
              {headline}
            </div>
            <div className="setup-actions st" style={{ '--d': '350ms' }}>
              {next ? (
                <Link to={next.to} className="btn primary setup-action" onClick={() => start(next, steps.indexOf(next), steps.length)}>
                  <span className="setup-action-text">Next: {next.title}</span> <ArrowRight size={15} />
                </Link>
              ) : (
                <Link to={ctx.from} className="btn primary setup-action">
                  <span className="setup-action-text">Back to setup</span> <ArrowRight size={15} />
                </Link>
              )}
              <Link to={SKIP_ROUTE} className="setup-skip" onClick={clear}>
                Skip for now
              </Link>
            </div>
          </div>
        </div>
      </m.div>
    </div>
  );
}
