import { memo } from 'react';
import { COLORS, HALO_CONFIG, SCENE_VIEWBOX } from './config';

/**
 * Calm "breathing halo" centerpiece centered inside the glass sphere:
 * - Small luminous core dot (~0.05D) with soft radial glow
 * - Three 1px concentric glass-edge rings (0.16D, 0.26D, 0.36D) with directional gradients
 * - Smooth ease-in-out staggered 5.5s breathing, hover drift/brighten, and core click ripple
 */
export const HaloCore = memo(function HaloCore({
  uid,
  coreGlowRef,
  ringRefs,
  coreRippleRef,
  intensity = 1,
}) {
  const { orbX, orbY, orbD } = SCENE_VIEWBOX;
  const { coreRadius, glowRadius, rings } = HALO_CONFIG;

  const coreGlowGradId = `${uid}-halo-core-glow`;
  const ringGradIds = rings.map((_, idx) => `${uid}-halo-ring-grad-${idx}`);

  return (
    <g data-halo-core="true" opacity={intensity} pointerEvents="none">
      <defs>
        <radialGradient id={coreGlowGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={COLORS.haloBloomCore} />
          <stop offset="35%" stopColor={COLORS.haloBloomMid} />
          <stop offset="100%" stopColor={COLORS.haloBloomMid} stopOpacity="0" />
        </radialGradient>

        {/* Faint directional gradients for dark-mode concentric rings */}
        <linearGradient id={ringGradIds[0]} x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor={COLORS.haloRingBright} />
          <stop offset="52%" stopColor={COLORS.haloRingSoft} />
          <stop offset="100%" stopColor={COLORS.haloRingBright} stopOpacity="0.65" />
        </linearGradient>

        <linearGradient id={ringGradIds[1]} x1="85%" y1="12%" x2="15%" y2="88%">
          <stop offset="0%" stopColor={COLORS.haloRingBright} stopOpacity="0.88" />
          <stop offset="48%" stopColor={COLORS.haloRingSoft} />
          <stop offset="100%" stopColor={COLORS.haloRingBright} stopOpacity="0.58" />
        </linearGradient>

        <linearGradient id={ringGradIds[2]} x1="25%" y1="5%" x2="75%" y2="95%">
          <stop offset="0%" stopColor={COLORS.haloRingBright} stopOpacity="0.82" />
          <stop offset="55%" stopColor={COLORS.haloRingSoft} />
          <stop offset="100%" stopColor={COLORS.haloRingBright} stopOpacity="0.45" />
        </linearGradient>
      </defs>

      {/* Soft radial glow behind the core dot */}
      <circle
        ref={coreGlowRef}
        cx={orbX}
        cy={orbY}
        r={glowRadius}
        fill={`url(#${coreGlowGradId})`}
        style={{ opacity: COLORS.haloCoreGlowOpacity }}
      />

      {/* Breathing rings: single delicate 0.8px white ring in light; 3-ring centerpiece preserved in dark */}
      {rings.map((ring, idx) => {
        const baseR = (ring.diameterFrac * orbD) / 2;
        const opacityExpr = ring.primary
          ? `calc(${COLORS.haloPrimaryRingOpacity} * ${COLORS.haloRingScale})`
          : `calc(${ring.opacity} * ${COLORS.haloRingExtraOpacity} * ${COLORS.haloRingScale})`;
        return (
          <circle
            key={`halo-ring-${idx}`}
            ref={(el) => {
              if (ringRefs?.current) ringRefs.current[idx] = el;
            }}
            cx={orbX}
            cy={orbY}
            r={baseR}
            fill="none"
            stroke={ring.primary ? COLORS.haloRingColor : `url(#${ringGradIds[idx]})`}
            strokeWidth="0.8"
            vectorEffect="non-scaling-stroke"
            style={{
              strokeWidth: COLORS.haloRingWidth,
              opacity: opacityExpr,
            }}
          />
        );
      })}

      {/* Small bright core dot (~0.05D diameter) */}
      <circle cx={orbX} cy={orbY} r={coreRadius} fill={COLORS.haloCore} style={{ opacity: COLORS.haloCoreOpacity }} />

      {/* Soft click ripple expanding smoothly from the core */}
      <circle
        ref={coreRippleRef}
        cx={orbX}
        cy={orbY}
        r={coreRadius}
        fill="none"
        stroke={COLORS.haloRipple}
        strokeWidth="1.2"
        vectorEffect="non-scaling-stroke"
        opacity="0"
      />
    </g>
  );
});

/**
 * Updates the staggered 5.5s ease-in-out breathing rings, +-8% core glow pulse,
 * hover outward expansion + 15% brighten, and soft click ripple inside rAF.
 */
export function updateHaloCore(
  coreGlowRef,
  ringRefs,
  coreRippleRef,
  t,
  pointer,
  intensity = 1,
) {
  const { orbD } = SCENE_VIEWBOX;
  const {
    coreRadius,
    glowRadius,
    cyclePeriod,
    expandAmp,
    coreGlowPulse,
    hoverExpandBoost,
    hoverBrightnessBoost,
    clickRippleDuration,
    rings,
  } = HALO_CONFIG;

  const hover = pointer?.hoverEnergy ?? 0;
  const hoverBrightMult = 1 + hoverBrightnessBoost * hover;

  if (coreGlowRef?.current) {
    const coreWave = t === 0 ? 0 : Math.sin((t * Math.PI * 2) / cyclePeriod);
    const r = glowRadius * (1 + coreGlowPulse * coreWave + 0.05 * hover);
    const glowScale = Math.min(1.2, (1 + coreGlowPulse * coreWave) * hoverBrightMult * intensity);
    coreGlowRef.current.setAttribute('r', r.toFixed(2));
    coreGlowRef.current.style.opacity = `calc(${glowScale.toFixed(3)} * ${COLORS.haloCoreGlowOpacity})`;
  }

  for (let i = 0; i < rings.length; i += 1) {
    const ringEl = ringRefs?.current?.[i];
    if (!ringEl) continue;

    const ring = rings[i];
    const baseR = (ring.diameterFrac * orbD) / 2;

    let breath = 0;
    if (t > 0) {
      const phase = ((t / cyclePeriod + ring.phaseFrac) % 1) * Math.PI * 2;
      breath = 0.5 - 0.5 * Math.cos(phase); // smooth 0 -> 1 -> 0 ease-in-out sine
    }

    const r = baseR * (1 + expandAmp * breath + hoverExpandBoost * hover);
    const fadeFactor = 1 - 0.28 * breath;
    const themeGate = ring.primary ? COLORS.haloPrimaryRingOpacity : `calc(${ring.opacity} * ${COLORS.haloRingExtraOpacity})`;
    const opMult = fadeFactor * hoverBrightMult * intensity;

    ringEl.setAttribute('r', r.toFixed(2));
    ringEl.style.opacity = `calc(${opMult.toFixed(4)} * ${themeGate} * ${COLORS.haloRingScale})`;
  }

  if (coreRippleRef?.current) {
    const age = pointer ? t - pointer.clickTime : 99;
    if (t > 0 && age >= 0 && age < clickRippleDuration) {
      const p = age / clickRippleDuration;
      const eased = 1 - Math.pow(1 - p, 3);
      const r = coreRadius * 1.4 + eased * (orbD * 0.2);
      const op = (1 - eased) * 0.72;
      coreRippleRef.current.setAttribute('r', r.toFixed(2));
      coreRippleRef.current.setAttribute('opacity', op.toFixed(3));
    } else {
      coreRippleRef.current.setAttribute('opacity', '0');
    }
  }
}
