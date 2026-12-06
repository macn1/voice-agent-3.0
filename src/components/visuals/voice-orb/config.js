/**
 * All tunables for the VoiceOrb & Glass Pearl Lenses vector scene.
 * Colors and blend modes reference CSS custom properties in `src/design/theme.css`
 * so light and dark themes recolor seamlessly via CSS transitions.
 */

const ORB_D = 220;

export const SCENE_VIEWBOX = {
  width: 1860,
  height: 460,
  orbX: 620,
  orbY: 212,
  orbR: ORB_D / 2, // 110
  orbD: ORB_D,
  floorY: Math.round(212 + ORB_D * 0.56), // 335 (0.56D below sphere center)
};

export const COLORS = {
  hazeCore: 'var(--orb-haze-core)',
  hazeMid: 'var(--orb-haze-mid)',

  glassTop: 'var(--orb-glass-top)',
  glassMid: 'var(--orb-glass-mid)',
  glassBottom: 'var(--orb-glass-bottom)',
  glassEdge: 'var(--orb-glass-edge)',
  innerGlow: 'var(--orb-inner-glow)',
  refractionShadow: 'var(--orb-refraction-shadow)',
  rimWidth: 'var(--orb-rim-width)',
  rimBright: 'var(--orb-rim-bright)',
  rimWarm: 'var(--orb-rim-warm)',
  specular: 'var(--orb-specular)',
  glintOpacity: 'var(--orb-glint-opacity)',
  bevelOpacity: 'var(--orb-bevel-opacity)',
  outerHalo: 'var(--orb-outer-halo)',
  dropShadow: 'var(--orb-drop-shadow)',
  ripple: 'var(--orb-ripple)',

  haloBloomCore: 'var(--orb-halo-bloom-core)',
  haloBloomMid: 'var(--orb-halo-bloom-mid)',
  haloRingColor: 'var(--orb-halo-ring-color)',
  haloRingWidth: 'var(--orb-halo-ring-width)',
  haloPrimaryRingOpacity: 'var(--orb-halo-primary-ring-opacity)',
  haloRingExtraOpacity: 'var(--orb-halo-ring-extra-opacity)',
  haloCore: 'var(--orb-halo-core)',
  haloCoreOpacity: 'var(--orb-halo-core-opacity)',
  haloCoreRing: 'var(--orb-halo-core-ring)',
  haloGlow: 'var(--orb-halo-glow)',
  haloRingBright: 'var(--orb-halo-ring-bright)',
  haloRingSoft: 'var(--orb-halo-ring-soft)',
  haloRingScale: 'var(--orb-halo-ring-scale)',
  haloCoreGlowOpacity: 'var(--orb-halo-core-glow-opacity)',
  haloRipple: 'var(--orb-halo-ripple)',

  mainCoreWidth: 'var(--orb-main-core-width)',
  compCoreWidth: 'var(--orb-comp-core-width)',
  ribbonGoldStart: 'var(--orb-ribbon-gold-start)',
  ribbonGoldMid: 'var(--orb-ribbon-gold-mid)',
  ribbonGoldEnd: 'var(--orb-ribbon-gold-end)',
  ribbonComp: 'var(--orb-ribbon-comp)',
  ribbonMid: 'var(--orb-ribbon-mid)',
  ribbonSheet: 'var(--orb-ribbon-sheet)',
  ribbonCore: 'var(--orb-ribbon-core)',
  ribbonSweep: 'var(--orb-ribbon-sweep)',
  ribbonBlend: 'var(--orb-ribbon-blend)',
  ribbonSheetBlend: 'var(--orb-ribbon-sheet-blend)',
  ribbonHighlightOpacity: 'var(--orb-ribbon-highlight-opacity)',
  mainCoreOpacity: 'var(--orb-main-core-opacity)',
  sheetOpacity: 'var(--orb-sheet-opacity)',
  bloomOpacity: 'var(--orb-bloom-opacity)',
  compOpacity: 'var(--orb-comp-opacity)',
  midOpacityScale: 'var(--orb-mid-opacity-scale)',
  crossingOpacity: 'var(--orb-crossing-opacity)',

  lensRimWidth: 'var(--orb-lens-rim-width)',
  lensFillTop: 'var(--orb-lens-fill-top)',
  lensFillCenter: 'var(--orb-lens-fill-center)',
  lensFillBottom: 'var(--orb-lens-fill-bottom)',
  lensRefract: 'var(--orb-lens-refract)',
  lensBevel: 'var(--orb-lens-bevel)',
  lensStreak: 'var(--orb-lens-streak)',
  lensStreakOpacity: 'var(--orb-lens-streak-opacity)',
  lensCenter: 'var(--orb-lens-center)',
  lensEdge: 'var(--orb-lens-edge)',
  lensSheen: 'var(--orb-lens-sheen)',
  lensRimGold: 'var(--orb-lens-rim-gold)',
  lensRimCream: 'var(--orb-lens-rim-cream)',
  lensOuterRing: 'var(--orb-lens-outer-ring)',
  lensShadow: 'var(--orb-lens-shadow)',
  lensIcon: 'var(--orb-lens-icon)',
  lensIconOpacity: 'var(--orb-lens-icon-opacity)',

  floorGlow: 'var(--orb-floor-glow)',
  floorCore: 'var(--orb-floor-core)',
  floorCoreOpacity: 'var(--orb-floor-core-opacity)',
  floorOpacity: 'var(--orb-floor-opacity)',
  floorShadow: 'var(--orb-floor-shadow)',
  floorLine: 'var(--orb-floor-line)',
  floorStreak: 'var(--orb-floor-streak)',
  streakOpacityScale: 'var(--orb-streak-opacity-scale)',
  reflectionOpacity: 'var(--orb-reflection-opacity)',
};

export const VARIANTS = {
  login: {
    intensity: 1,
    orbScale: 1,
    showFloor: true,
    showHaze: true,
  },
  signup: {
    intensity: 0.92,
    orbScale: 0.94,
    showFloor: true,
    showHaze: true,
  },
  onboarding: {
    intensity: 1.04,
    orbScale: 1,
    showFloor: true,
    showHaze: true,
  },
  compact: {
    intensity: 0.88,
    orbScale: 0.9,
    showFloor: false,
    showHaze: true,
  },
};

/* Glass Pearl Lenses -------------------------------------------------- */

export const LENS_COUNT = {
  desktop: 5,
  tablet: 3,
  mobile: 2,
};

// Nearest-to-farthest fractions of D
export const LENS_SIZES = {
  heights: [0.82, 0.64, 0.56, 0.44, 0.32],
  widths: [0.3, 0.19, 0.17, 0.16, 0.14],
};

// Horizontal center offsets from sphere center (right side varied +-0.03D)
export const LENS_OFFSETS = {
  left: [0.63, 0.8, 0.95, 1.1, 1.25],
  right: [0.64, 0.82, 0.94, 1.11, 1.23],
};

// Stronger atmospheric taper on farthest lenses while keeping outer slices translucent
export const LENS_OPACITIES = [1.0, 0.88, 0.74, 0.62, 0.5];

export const LENS_ICONS = {
  left: ['shield-check', 'cloud', 'plane', 'shopping-bag', 'briefcase'],
  right: ['car', 'house', 'sparkles', 'book-open', 'landmark'],
};

const FLOAT_AMP = [11.0, 9.5, 8.2, 7.0, 6.0];
const FLOAT_PERIOD_L = [6.2, 7.1, 5.4, 7.8, 5.1];
const FLOAT_PERIOD_R = [5.8, 7.5, 6.6, 5.2, 6.9];
const SCALE_PERIOD_L = [6.8, 8.2, 6.3, 8.8, 7.4];
const SCALE_PERIOD_R = [7.6, 6.4, 8.6, 6.1, 7.9];

export const LENS_MOTION = {
  scaleCenter: 0.99, // midpoint of 0.94..1.04
  scaleAmp: 0.05,
};

export const LENSES = [
  ...LENS_SIZES.heights.map((h, index) => ({
    id: `left-${index}`,
    side: 'left',
    index,
    cx: SCENE_VIEWBOX.orbX - LENS_OFFSETS.left[index] * ORB_D,
    cy: SCENE_VIEWBOX.orbY,
    rx: (LENS_SIZES.widths[index] * ORB_D) / 2,
    ry: (h * ORB_D) / 2,
    opacity: LENS_OPACITIES[index],
    icon: LENS_ICONS.left[index],
    depth: 1 - index * 0.16,
    floatAmp: FLOAT_AMP[index],
    floatPeriod: FLOAT_PERIOD_L[index],
    scalePeriod: SCALE_PERIOD_L[index],
    phase: 0.4 + index * 1.15,
    reflect: index <= 2,
    isTail: false,
  })),
  ...LENS_SIZES.heights.map((h, index) => ({
    id: `right-${index}`,
    side: 'right',
    index,
    cx: SCENE_VIEWBOX.orbX + LENS_OFFSETS.right[index] * ORB_D,
    cy: SCENE_VIEWBOX.orbY,
    rx: (LENS_SIZES.widths[index] * ORB_D) / 2,
    ry: (h * ORB_D) / 2,
    opacity: LENS_OPACITIES[index],
    icon: LENS_ICONS.right[index],
    depth: 1 - index * 0.16,
    floatAmp: FLOAT_AMP[index] * 0.95,
    floatPeriod: FLOAT_PERIOD_R[index],
    scalePeriod: SCALE_PERIOD_R[index],
    phase: 1.9 + index * 1.1,
    reflect: index <= 2,
    isTail: false,
  })),
];

// Faint tiny right-tail lenses rendered beyond the login card on desktop (>=1024px)
export const LENS_TAIL = [
  {
    id: 'right-tail-0',
    side: 'right-tail',
    index: 0,
    cx: SCENE_VIEWBOX.orbX + 3.48 * ORB_D,
    cy: SCENE_VIEWBOX.orbY,
    rx: (0.1 * ORB_D) / 2,
    ry: (0.24 * ORB_D) / 2,
    opacity: 0.38,
    icon: null,
    depth: 0.28,
    floatAmp: 6.2,
    floatPeriod: 7.4,
    scalePeriod: 8.1,
    phase: 2.6,
    reflect: false,
    isTail: true,
  },
  {
    id: 'right-tail-1',
    side: 'right-tail',
    index: 1,
    cx: SCENE_VIEWBOX.orbX + 3.74 * ORB_D,
    cy: SCENE_VIEWBOX.orbY,
    rx: (0.08 * ORB_D) / 2,
    ry: (0.17 * ORB_D) / 2,
    opacity: 0.18,
    icon: null,
    depth: 0.2,
    floatAmp: 5.4,
    floatPeriod: 6.7,
    scalePeriod: 7.5,
    phase: 4.1,
    reflect: false,
    isTail: true,
  },
];

/* Gold Double-Helix Ribbon -------------------------------------------- */

export const HELIX_CONFIG = {
  leftSpan: 2.3 * ORB_D, // 506 to the left of sphere center
  rightSpan: 4.6 * ORB_D, // 1012 to the right of sphere center (behind + past login card)
  compactRightSpan: 2.3 * ORB_D, // stacked mobile/tablet width without extending past card
  crossingHalfWave: 0.56 * ORB_D,
  baseAmp: 0.21 * ORB_D,
  periodRange: [9, 13],
  sweepPeriod: 8.0, // slow left-to-right light shimmer
  glowBlur: 14,
  midBlur: 2,
  highlightOffsetY: -0.8,
  highlightWidth: 0.6,
};

// Fixed horizontal crossing X offsets (relative to orbX) where strands cross front glass planes
export const HELIX_CROSSING_X = [
  -1.1, -0.95, -0.8, -0.63, 0, 0.64, 0.82, 0.94, 1.11,
];

/**
 * 2 main helix strands (phase 0 & PI) + 2 thinner companion strands.
 * Under 1024px, keeps the 2 main strands, hides the long right tail, and skips SVG blur filters.
 */
export const HELIX_STRANDS = [
  {
    id: 'helix-main-a',
    role: 'main',
    helixPhase: 0,
    flowPeriod: 10.6,
    travelPhase: 0.2,
    ampScale: 1.0,
    yOffset: -1,
    coreWidth: 1.2,
    midWidth: 5.0,
    glowWidth: 30,
    midOpacity: 0.3,
    glowOpacity: 0.14,
    keepTablet: true,
  },
  {
    id: 'helix-main-b',
    role: 'main',
    helixPhase: Math.PI,
    flowPeriod: -11.8,
    travelPhase: 1.85,
    ampScale: 0.94,
    yOffset: 2,
    coreWidth: 1.15,
    midWidth: 4.5,
    glowWidth: 28,
    midOpacity: 0.26,
    glowOpacity: 0.12,
    keepTablet: true,
  },
  {
    id: 'helix-comp-a',
    role: 'companion',
    helixPhase: 0.24,
    flowPeriod: 9.4,
    travelPhase: 2.7,
    ampScale: 0.82,
    yOffset: 4,
    coreWidth: 0.9,
    midWidth: 3.8,
    glowWidth: 22,
    midOpacity: 0.16,
    glowOpacity: 0.08,
    keepTablet: false,
  },
  {
    id: 'helix-comp-b',
    role: 'companion',
    helixPhase: Math.PI + 0.22,
    flowPeriod: 12.6,
    travelPhase: 4.1,
    ampScale: 0.78,
    yOffset: -3,
    coreWidth: 0.85,
    midWidth: 3.5,
    glowWidth: 20,
    midOpacity: 0.14,
    glowOpacity: 0.07,
    keepTablet: false,
  },
];

/* Breathing Halo Centerpiece (Inside Sphere) -------------------------- */

export const HALO_CONFIG = {
  coreRadius: ORB_D * 0.025, // 0.05D core diameter
  glowRadius: ORB_D * 0.16, // 0.32D soft radial bloom fading cleanly before sphere edge
  cyclePeriod: 5.5, // staggered 5.5s ease-in-out sine breathing
  expandAmp: 0.06, // ring expands by ~6% and gently fades
  coreGlowPulse: 0.08, // +-8% soft pulse on core glow
  hoverExpandBoost: 0.025, // ring drifts outward slightly on sphere hover
  hoverBrightnessBoost: 0.15, // +15% brightness on sphere hover
  clickRippleDuration: 0.95, // single soft ripple ring expanding from core on click
  rings: [
    { diameterFrac: 0.26, opacity: 0.55, phaseFrac: 1 / 3, primary: true },
    { diameterFrac: 0.16, opacity: 0.75, phaseFrac: 0, primary: false },
    { diameterFrac: 0.36, opacity: 0.38, phaseFrac: 2 / 3, primary: false },
  ],
};

/* Glossy Floor & Reflection ------------------------------------------- */

export const FLOOR_CONFIG = {
  floorY: SCENE_VIEWBOX.floorY,
  reflectionOpacity: 0.26,
  reflectionBlur: 4.0,
  contactGlowBlur: 7,
  fadeDist: ORB_D * 0.5, // 110
  contactGlowRx: (ORB_D * 1.4) / 2,
  contactGlowRy: (ORB_D * 0.14) / 2,
  contactShadowOpacity: 0.06,
  streaks: [
    { xOffset: -0.95 * ORB_D, width: 7, height: 0.3 * ORB_D, opacity: 0.045 },
    { xOffset: -0.66 * ORB_D, width: 10, height: 0.38 * ORB_D, opacity: 0.06 },
    { xOffset: -0.32 * ORB_D, width: 11, height: 0.42 * ORB_D, opacity: 0.075 },
    { xOffset: -0.06 * ORB_D, width: 14, height: 0.46 * ORB_D, opacity: 0.085 },
    { xOffset: 0.16 * ORB_D, width: 12, height: 0.44 * ORB_D, opacity: 0.075 },
    { xOffset: 0.42 * ORB_D, width: 9, height: 0.36 * ORB_D, opacity: 0.06 },
    { xOffset: 0.72 * ORB_D, width: 8, height: 0.32 * ORB_D, opacity: 0.05 },
  ],
};

/* Pointer Parallax & Interaction -------------------------------------- */

export const PARALLAX = {
  lerpFactor: 0.09,
  lensOffset: { x: 10, y: 7 },
  orbOffset: { x: 5, y: 3.5 },
  ribbonOffset: { x: 8, y: 5.5 },
  reflectionOffset: { x: 4, y: 1.5 },
  lensCursorRadius: 155,
  lensLeanStrength: 5.5,
  ribbonBendRadius: 240,
  ribbonBendStrength: 11,
};

export const INTERACTION = {
  hoverScale: 1.03,
  hoverGlowBoost: 1.15,
  clickRippleDuration: 1.05,
  floorPulsePeriod: 4.5, // +-8% over 4.5s
  floorPulseAmp: 0.08,
  autoDriftSpeedX: 0.22,
  autoDriftSpeedY: 0.16,
};
