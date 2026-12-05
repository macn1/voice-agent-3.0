// Scene colours, derived from the design tokens (src/design/theme.js, a mirror of tokens.css).
// Nothing here is a literal: every colour is a token or a blend of tokens, so
// changing the palette in tokens recolours the 3D and canvas art.
import { theme } from '../design/theme';

const c = theme.colors;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (rgbArr) => `#${rgbArr.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
/** Blend two token colours: t = share of `b`. */
export const mix = (a, b, t) => {
  const x = hex(a);
  const y = hex(b);
  return toHex(x.map((v, i) => v + (y[i] - v) * t));
};

/** "#rrggbb" -> "r,g,b" for canvas gradients and the wave shader. */
export const rgb = (h) => hex(h).join(',');

const white = c.neutral.surface;

export const heroColors = {
  waves: [
    { core: c.scene3d['hero-bar'], halo: c.warm['packet'] },
    { core: c.scene3d['wave-core'], halo: c.warm['amber-wave'] },
    { core: white, halo: c.warm['peach-node'] },
  ],
  glow: c.warm.strand,
  glowSoft: c.scene3d['wave-core'],
  bar: c.scene3d['hero-bar'],
};

const bg = c.scene3d['hero-3d-bg'];
export const heroModelColors = {
  background: bg,
  floor: mix(bg, c.warm['peach-node'], 0.35),
  floorEmissive: bg,
  floorGlow: mix(c.warm['peach-node'], c.warm.packet, 0.2),
  floorGlowEdge: c.warm['peach-node'],
  glass: white,
  glassAttenuation: mix(white, c.warm['peach-node'], 0.12),
  fillLight: mix(white, c.warm['peach-node'], 0.1),
  bounceLight: mix(white, c.warm['peach-node'], 0.25),
  keyLight: white,
  rimLight: mix(white, c.warm['peach-node'], 0.6),
  ringLight: mix(white, c.warm['peach-node'], 0.08),
};

/**
 * Dark variant. The page background comes from the live `--background` token
 * (tokens.css), so the scene edges dissolve into the page with no seam. Glass and
 * lights stay warm-white; the floor and waves lean on the amber tokens, which
 * read as emitted light on a dark ground.
 */
export function darkSceneColors() {
  const css = getComputedStyle(document.documentElement).getPropertyValue('--background').trim();
  const bg = /^#[0-9a-f]{6}$/i.test(css) ? css : c.brand.dark;
  const amber = c.warm['amber-wave'];
  const heroDark = {
    waves: [
      { core: c.scene3d['hero-bar'], halo: c.warm.amber },
      { core: c.scene3d['wave-core'], halo: c.warm['amber-hi'] },
      { core: white, halo: c.warm.packet },
    ],
    glow: c.warm.amber,
    glowSoft: c.warm.strand,
    bar: c.scene3d['hero-bar'],
  };
  const model = {
    background: bg,
    floor: mix(bg, amber, 0.1),
    floorEmissive: mix(bg, amber, 0.06),
    floorGlow: c.warm.amber,
    floorGlowEdge: bg,
    glass: mix(white, bg, 0.12),
    glassAttenuation: mix(white, c.warm.amber, 0.28),
    fillLight: mix(bg, c.warm['peach-node'], 0.35),
    bounceLight: mix(bg, c.warm.amber, 0.5),
    keyLight: white,
    rimLight: c.warm['amber-hi'],
    ringLight: mix(white, c.warm['peach-node'], 0.3),
  };
  return { hero: heroDark, model };
}
