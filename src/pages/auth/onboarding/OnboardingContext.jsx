import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';

const KEY = 'aurlynn.onboarding.pill';
export const ONBOARDING_ROUTE = '/welcome';
/** Where "Skip for now" goes, on the Get started page and on the setup pill alike. */
export const SKIP_ROUTE = '/';

const Ctx = createContext(null);

const read = () => {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
    return v && typeof v.stepId === 'string' ? v : null;
  } catch {
    return null;
  }
};

/**
 * Remembers which onboarding step the user opened, so the setup pill can follow them to the
 * destination screen and back. Kept in sessionStorage (survives refresh, not a new tab) and
 * cleared whenever the user is on the onboarding page.
 */
export function OnboardingProvider({ children }) {
  const { pathname } = useLocation();
  const [ctx, setCtx] = useState(read);

  const persist = useCallback((next) => {
    try {
      if (next) sessionStorage.setItem(KEY, JSON.stringify(next));
      else sessionStorage.removeItem(KEY);
    } catch {
      /* storage unavailable: the pill still works for this page load */
    }
    setCtx(next);
  }, []);

  useEffect(() => {
    if (pathname === ONBOARDING_ROUTE) persist(null);
  }, [pathname, persist]);

  const value = useMemo(
    () => ({
      ctx,
      start: (step, index, total) =>
        persist({ stepId: step.id, index, total, title: step.title, from: ONBOARDING_ROUTE }),
      clear: () => persist(null),
    }),
    [ctx, persist],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useOnboarding() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useOnboarding must be used inside OnboardingProvider');
  return v;
}
