// Motion tokens. Mirrors the design handoff (tokens.json -> motion); one place to tune.
export const ease = {
  reveal: [0.22, 1, 0.36, 1],
  outExpo: [0.16, 1, 0.3, 1],
  outPower3: [0.215, 0.61, 0.355, 1],
  inOut: [0.83, 0, 0.17, 1],
};

export const spring = {
  ui: { type: 'spring', stiffness: 240, damping: 24 },
  snappy: { type: 'spring', stiffness: 260, damping: 24 },
  pill: { type: 'spring', stiffness: 380, damping: 34 },
  pop: { type: 'spring', stiffness: 420, damping: 20 },
  progress: { type: 'spring', stiffness: 140, damping: 24 },
};

// Seconds. Product screens use `app`; hero-scale timings are for login/onboarding.
export const duration = {
  instant: 0.15,
  fast: 0.2,
  app: 0.3,
  page: 0.25,
  reveal: 0.7,
  hero: 0.85,
};

export const stagger = { group: 0.08, appGroup: 0.05, lines: 0.1 };
