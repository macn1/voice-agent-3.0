import { memo } from 'react';
import { COLORS, INTERACTION, PARALLAX, SCENE_VIEWBOX } from './config';

/**
 * Updates sphere parallax, hover scale (1.03), halo intensity (+20%),
 * and click ripple ring inside the rAF loop.
 */
export function updateOrb(orbGroupRef, haloRef, rippleRef, t, pointer, orbScale = 1) {
  if (orbGroupRef.current) {
    const px = (pointer?.smoothX ?? 0) * PARALLAX.orbOffset.x;
    const py = (pointer?.smoothY ?? 0) * PARALLAX.orbOffset.y + Math.sin(t * 0.72) * 2.0;
    const scale = orbScale * (1 + (pointer?.hoverEnergy ?? 0) * (INTERACTION.hoverScale - 1));
    const { orbX, orbY } = SCENE_VIEWBOX;
    orbGroupRef.current.setAttribute(
      'transform',
      `translate(${(orbX + px).toFixed(2)}, ${(orbY + py).toFixed(2)}) scale(${scale.toFixed(4)}) translate(${-orbX}, ${-orbY})`,
    );
  }

  if (haloRef.current) {
    const hoverGlow = (pointer?.hoverEnergy ?? 0) * (INTERACTION.hoverGlowBoost - 1);
    const pulse = 0.8 + 0.06 * Math.sin(t * 1.05) + hoverGlow + (pointer?.burst ?? 0) * 0.28;
    haloRef.current.setAttribute('opacity', Math.min(1, pulse).toFixed(3));
  }

  if (rippleRef.current) {
    const elapsed = t - (pointer?.clickTime ?? -10);
    const dur = INTERACTION.clickRippleDuration;
    if (elapsed >= 0 && elapsed < dur) {
      const p = elapsed / dur;
      const eased = 1 - Math.pow(1 - p, 3);
      const r = SCENE_VIEWBOX.orbR * (0.98 + eased * 0.48);
      const op = (1 - eased) * 0.62;
      rippleRef.current.setAttribute('r', r.toFixed(2));
      rippleRef.current.setAttribute('opacity', op.toFixed(3));
    } else {
      rippleRef.current.setAttribute('opacity', '0');
    }
  }
}

/**
 * Central clear-glass sphere:
 * - radial fill (~28% peach-white top-left to ~6% at edge)
 * - 1px bright gold-cream rim (~60% opacity)
 * - elongated upper specular highlight top-center-right + subtle top-left catchlight
 * - faint amber bottom inner refraction crescent (~20%) and subtle inner glow
 */
export const Orb = memo(function Orb({
  uid,
  orbGroupRef,
  haloRef,
  rippleRef,
  interactive = true,
  simplified = false,
  handlers,
  children,
}) {
  const { orbX, orbY, orbR, orbD } = SCENE_VIEWBOX;
  const haloId = `${uid}-orb-halo`;
  const bodyId = `${uid}-orb-body`;
  const innerGlowId = `${uid}-orb-inner-glow`;
  const refractionId = `${uid}-orb-refraction`;
  const rimId = `${uid}-orb-rim`;
  const specularId = `${uid}-orb-spec`;
  const clipId = `${uid}-orb-clip`;
  const specBlurId = `${uid}-orb-spec-blur`;
  const crescentBlurId = `${uid}-orb-crescent-blur`;
  const dropShadowId = `${uid}-orb-drop-shadow`;
  const filterPad = 110;
  const filterSize = orbD + filterPad * 2;
  const filterX = orbX - orbR - filterPad;
  const filterY = orbY - orbR - filterPad;

  return (
    <g ref={orbGroupRef}>
      <defs>
        <radialGradient id={haloId} cx="50%" cy="50%" r="50%">
          <stop offset="40%" stopColor={COLORS.outerHalo} />
          <stop offset="100%" stopColor={COLORS.outerHalo} stopOpacity="0" />
        </radialGradient>

        <radialGradient id={bodyId} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor={COLORS.glassTop} />
          <stop offset="52%" stopColor={COLORS.glassMid} />
          <stop offset="86%" stopColor={COLORS.glassBottom} />
          <stop offset="100%" stopColor={COLORS.glassEdge} />
        </radialGradient>

        <radialGradient id={innerGlowId} cx="50%" cy="54%" r="54%">
          <stop offset="0%" stopColor={COLORS.innerGlow} />
          <stop offset="68%" stopColor={COLORS.innerGlow} stopOpacity="0.28" />
          <stop offset="100%" stopColor={COLORS.innerGlow} stopOpacity="0" />
        </radialGradient>

        <linearGradient id={refractionId} x1="50%" y1="60%" x2="50%" y2="100%">
          <stop offset="0%" stopColor={COLORS.refractionShadow} stopOpacity="0" />
          <stop offset="100%" stopColor={COLORS.refractionShadow} />
        </linearGradient>

        <linearGradient id={rimId} x1="16%" y1="10%" x2="86%" y2="90%">
          <stop offset="0%" stopColor={COLORS.rimBright} />
          <stop offset="48%" stopColor={COLORS.rimWarm} />
          <stop offset="100%" stopColor={COLORS.rimBright} />
        </linearGradient>

        <radialGradient id={specularId} cx="50%" cy="46%" r="54%">
          <stop offset="0%" stopColor={COLORS.specular} />
          <stop offset="100%" stopColor={COLORS.specular} stopOpacity="0" />
        </radialGradient>

        <clipPath id={clipId}>
          <circle cx={orbX} cy={orbY} r={orbR} />
        </clipPath>

        {!simplified && (
          <>
            <filter
              id={specBlurId}
              filterUnits="userSpaceOnUse"
              x={filterX}
              y={filterY}
              width={filterSize}
              height={filterSize}
            >
              <feGaussianBlur stdDeviation="4" />
            </filter>
            <filter
              id={crescentBlurId}
              filterUnits="userSpaceOnUse"
              x={filterX}
              y={filterY}
              width={filterSize}
              height={filterSize}
            >
              <feGaussianBlur stdDeviation="5" />
            </filter>
            <filter
              id={dropShadowId}
              filterUnits="userSpaceOnUse"
              x={filterX}
              y={filterY}
              width={filterSize}
              height={filterSize}
            >
              <feGaussianBlur stdDeviation="18" />
            </filter>
          </>
        )}
      </defs>

      {/* Soft ambient sphere drop shadow (warm peach in light theme, transparent in dark) */}
      {!simplified && (
        <ellipse
          cx={orbX}
          cy={orbY + 18}
          rx={orbR * 0.94}
          ry={orbR * 0.9}
          fill={COLORS.dropShadow}
          filter={`url(#${dropShadowId})`}
          pointerEvents="none"
        />
      )}

      {/* Outer warm aura */}
      <circle ref={haloRef} cx={orbX} cy={orbY} r={orbR * 1.38} fill={`url(#${haloId})`} opacity="0.8" pointerEvents="none" />

      {/* Clear glass volume */}
      <g clipPath={`url(#${clipId})`} pointerEvents="none">
        <circle cx={orbX} cy={orbY} r={orbR} fill={`url(#${bodyId})`} />
        <circle cx={orbX} cy={orbY} r={orbR} fill={`url(#${innerGlowId})`} />

        {/* Subtle bottom inner champagne refraction crescent */}
        <ellipse
          cx={orbX}
          cy={orbY + orbR * 0.62}
          rx={orbR * 0.88}
          ry={orbR * 0.44}
          fill={`url(#${refractionId})`}
          filter={simplified ? undefined : `url(#${crescentBlurId})`}
        />

        {/* Elongated soft top-left specular highlight */}
        <ellipse
          cx={orbX - orbR * 0.28}
          cy={orbY - orbR * 0.54}
          rx={orbR * 0.42}
          ry={orbR * 0.13}
          transform={`rotate(-24 ${orbX - orbR * 0.28} ${orbY - orbR * 0.54})`}
          fill={`url(#${specularId})`}
          opacity="0.92"
          filter={simplified ? undefined : `url(#${specBlurId})`}
        />

        {/* Crisp 6px top-left catchlight glint */}
        <circle
          cx={orbX - orbR * 0.46}
          cy={orbY - orbR * 0.48}
          r={3}
          fill="#ffffff"
          style={{ opacity: COLORS.glintOpacity }}
        />

        {/* Delicate upper-left arc rim gleam */}
        <path
          d={`M ${(orbX - orbR * 0.68).toFixed(1)} ${(orbY - orbR * 0.42).toFixed(1)} A ${orbR * 0.88} ${orbR * 0.88} 0 0 1 ${(orbX + orbR * 0.34).toFixed(1)} ${(orbY - orbR * 0.8).toFixed(1)}`}
          fill="none"
          stroke={COLORS.specular}
          strokeWidth="1.0"
          strokeLinecap="round"
          strokeOpacity="0.72"
        />

        {/* Breathing halo centerpiece sits inside the sphere */}
        {children}
      </g>

      {/* Delicate white-to-champagne glass rim */}
      <circle
        cx={orbX}
        cy={orbY}
        r={orbR - 0.65}
        fill="none"
        stroke={`url(#${rimId})`}
        strokeWidth="1.2"
        style={{ strokeWidth: COLORS.rimWidth }}
        strokeOpacity="0.96"
        data-orb-rim="true"
        pointerEvents="none"
      />

      {/* Inner glass bevel ring */}
      <circle
        cx={orbX}
        cy={orbY}
        r={orbR - 3.5}
        fill="none"
        stroke={COLORS.rimBright}
        strokeWidth="0.6"
        style={{ opacity: COLORS.bevelOpacity }}
        pointerEvents="none"
      />

      {/* Click ripple ring */}
      <circle
        ref={rippleRef}
        cx={orbX}
        cy={orbY}
        r={orbR}
        fill="none"
        stroke={COLORS.ripple}
        strokeWidth="1.6"
        opacity="0"
        pointerEvents="none"
      />

      {/* Interactive hit circle restricted to the sphere only */}
      <circle
        cx={orbX}
        cy={orbY}
        r={orbR + 8}
        fill="transparent"
        pointerEvents={interactive ? 'auto' : 'none'}
        style={{ cursor: interactive ? 'pointer' : 'default' }}
        onMouseEnter={handlers?.onOrbEnter}
        onMouseLeave={handlers?.onOrbLeave}
        onClick={handlers?.onOrbClick}
        onTouchStart={handlers?.onTouchStart}
      />
    </g>
  );
});
