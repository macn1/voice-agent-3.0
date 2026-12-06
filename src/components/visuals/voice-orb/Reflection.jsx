import { memo } from 'react';
import { COLORS, FLOOR_CONFIG, INTERACTION, LENSES, LENS_COUNT, PARALLAX, SCENE_VIEWBOX } from './config';

/**
 * Updates reflection parallax and floor contact glow 6s +-6% pulse inside rAF.
 */
export function updateReflection(reflectionGroupRef, floorGlowRef, t, pointer) {
  if (reflectionGroupRef.current) {
    const px = (pointer?.smoothX ?? 0) * PARALLAX.reflectionOffset.x;
    const py = (pointer?.smoothY ?? 0) * PARALLAX.reflectionOffset.y;
    reflectionGroupRef.current.setAttribute('transform', `translate(${px.toFixed(2)}, ${py.toFixed(2)})`);
  }

  if (floorGlowRef.current) {
    const omega = (Math.PI * 2) / INTERACTION.floorPulsePeriod;
    const pulse = 1 + INTERACTION.floorPulseAmp * Math.sin(t * omega);
    const hoverBoost = 1 + (pointer?.hoverEnergy ?? 0) * 0.2 + (pointer?.burst ?? 0) * 0.18;
    floorGlowRef.current.style.opacity = `calc(${COLORS.floorOpacity} * ${(pulse * hoverBoost).toFixed(3)})`;
  }
}

/**
 * Glossy floor reflection:
 * - Mirrored, blurred (3.5px) sphere & floating lenses pivoting on floorY (0.56D below orbY),
 *   fading to 0 over 0.5D
 * - 7 vertical blurred warm light streaks (6-14px wide, 0.10-0.18 opacity, skipped <600px)
 * - 1.4D x 0.14D contact glow ellipse under the sphere + faint 0.08 contact shadow line
 */
export const Reflection = memo(function Reflection({
  uid,
  reflectionGroupRef,
  floorGlowRef,
  showFloor = true,
  maxPerSide = LENS_COUNT.desktop,
  showStreaks = true,
  simplified = false,
}) {
  if (!showFloor) return null;

  const { orbX, orbY, orbR, orbD } = SCENE_VIEWBOX;
  const { floorY, reflectionOpacity, reflectionBlur, contactGlowBlur, fadeDist, contactGlowRx, contactGlowRy, contactShadowOpacity, streaks } = FLOOR_CONFIG;
  const floorGlowId = `${uid}-floor-glow`;
  const floorGlowBlurId = `${uid}-floor-glow-blur`;
  const maskGradId = `${uid}-refl-grad`;
  const maskId = `${uid}-refl-mask`;
  const reflBlurId = `${uid}-refl-blur`;
  const streakBlurId = `${uid}-streak-blur`;
  const reflOrbGradId = `${uid}-refl-orb`;
  const shadowLineGradId = `${uid}-shadow-line`;
  const floorLineGradId = `${uid}-floor-line`;
  const streakGradId = `${uid}-streak-grad`;
  const reflectedLenses = LENSES.filter((l) => l.reflect && l.index < maxPerSide);
  const filterX = orbX - orbD * 1.45;
  const filterW = orbD * 2.9;
  const filterY = floorY - 56;
  const filterH = fadeDist + 112;

  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id={floorGlowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={COLORS.floorGlow} />
          <stop offset="58%" stopColor={COLORS.floorGlow} stopOpacity="0.48" />
          <stop offset="100%" stopColor={COLORS.floorGlow} stopOpacity="0" />
        </radialGradient>

        <radialGradient id={reflOrbGradId} cx="45%" cy="35%" r="65%">
          <stop offset="0%" stopColor={COLORS.innerGlow} />
          <stop offset="68%" stopColor={COLORS.glassBottom} />
          <stop offset="100%" stopColor={COLORS.glassBottom} stopOpacity="0" />
        </radialGradient>

        <linearGradient id={shadowLineGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={COLORS.floorShadow} stopOpacity="0" />
          <stop offset="22%" stopColor={COLORS.floorShadow} stopOpacity="1" />
          <stop offset="78%" stopColor={COLORS.floorShadow} stopOpacity="1" />
          <stop offset="100%" stopColor={COLORS.floorShadow} stopOpacity="0" />
        </linearGradient>

        <linearGradient id={floorLineGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={COLORS.floorLine} stopOpacity="0" />
          <stop offset="24%" stopColor={COLORS.floorLine} stopOpacity="1" />
          <stop offset="76%" stopColor={COLORS.floorLine} stopOpacity="1" />
          <stop offset="100%" stopColor={COLORS.floorLine} stopOpacity="0" />
        </linearGradient>

        <linearGradient id={streakGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={COLORS.floorStreak} stopOpacity="0.9" />
          <stop offset="55%" stopColor={COLORS.floorStreak} stopOpacity="0.4" />
          <stop offset="100%" stopColor={COLORS.floorStreak} stopOpacity="0" />
        </linearGradient>

        <linearGradient id={maskGradId} gradientUnits="userSpaceOnUse" x1="0" y1={floorY} x2="0" y2={floorY + fadeDist}>
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="36%" stopColor="#ffffff" stopOpacity="0.42" />
          <stop offset="68%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="88%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </linearGradient>

        <mask id={maskId} maskUnits="userSpaceOnUse" x={filterX} y={floorY - 4} width={filterW} height={fadeDist + 40}>
          <rect x={filterX} y={floorY - 4} width={filterW} height={fadeDist + 40} fill={`url(#${maskGradId})`} />
        </mask>

        {!simplified && (
          <>
            <filter
              id={reflBlurId}
              filterUnits="userSpaceOnUse"
              x={filterX}
              y={filterY}
              width={filterW}
              height={filterH}
            >
              <feGaussianBlur stdDeviation={reflectionBlur} />
            </filter>
            <filter
              id={streakBlurId}
              filterUnits="userSpaceOnUse"
              x={filterX}
              y={filterY}
              width={filterW}
              height={filterH}
            >
              <feGaussianBlur stdDeviation="5" />
            </filter>
            <filter
              id={floorGlowBlurId}
              filterUnits="userSpaceOnUse"
              x={orbX - contactGlowRx - 48}
              y={floorY - contactGlowRy - 48}
              width={contactGlowRx * 2 + 96}
              height={contactGlowRy * 2 + 96}
            >
              <feGaussianBlur stdDeviation={contactGlowBlur} />
            </filter>
          </>
        )}
      </defs>

      <g ref={reflectionGroupRef}>
        {/* Mirrored, blurred sphere & lenses + vertical light streaks */}
        <g mask={`url(#${maskId})`}>
          <g style={{ opacity: `var(--orb-reflection-opacity, ${reflectionOpacity})` }}>
            <g
              transform={`translate(0, ${floorY}) scale(1, -0.5) translate(0, ${-floorY})`}
              filter={simplified ? undefined : `url(#${reflBlurId})`}
            >
              <circle cx={orbX} cy={orbY} r={orbR} fill={`url(#${reflOrbGradId})`} />
              <circle cx={orbX} cy={orbY} r={orbR - 1} fill="none" stroke={COLORS.rimWarm} strokeWidth="1.5" strokeOpacity="0.6" />
              <circle cx={orbX} cy={orbY - 2} r={orbR * 0.28} fill={COLORS.haloGlow} opacity="0.4" />

              {reflectedLenses.map((lens) => (
                <ellipse
                  key={`refl-${lens.id}`}
                  cx={lens.cx}
                  cy={lens.cy}
                  rx={lens.rx}
                  ry={lens.ry}
                  fill={COLORS.lensEdge}
                  stroke={COLORS.lensRimGold}
                  strokeWidth="1.2"
                  opacity={lens.opacity * 0.65}
                />
              ))}
            </g>
          </g>

          {/* 7 vertical warm glossy floor light streaks under sphere & inner lenses */}
          {showStreaks && (
            <g filter={simplified ? undefined : `url(#${streakBlurId})`}>
              {streaks.map((s, idx) => (
                <rect
                  key={`streak-${idx}`}
                  x={orbX + s.xOffset - s.width / 2}
                  y={floorY - 2}
                  width={s.width}
                  height={s.height}
                  rx={s.width / 2}
                  fill={`url(#${streakGradId})`}
                  style={{ opacity: `calc(${s.opacity} * ${COLORS.streakOpacityScale})` }}
                />
              ))}
            </g>
          )}
        </g>

        {/* Subtle 1px glossy floor horizon line */}
        <line
          x1={orbX - orbD * 1.6}
          y1={floorY}
          x2={orbX + orbD * 1.6}
          y2={floorY}
          stroke={`url(#${floorLineGradId})`}
          strokeWidth="1"
        />

        {/* Faint contact shadow line under the lenses */}
        <ellipse
          cx={orbX}
          cy={floorY}
          rx={orbD * 1.32}
          ry="1.8"
          fill={`url(#${shadowLineGradId})`}
          opacity={contactShadowOpacity}
        />

        {/* Wide soft contact glow under the sphere (1.4D x 0.14D, 14px blur) */}
        <g ref={floorGlowRef} style={{ opacity: COLORS.floorOpacity }}>
          <ellipse
            cx={orbX}
            cy={floorY + 1}
            rx={contactGlowRx}
            ry={contactGlowRy}
            fill={`url(#${floorGlowId})`}
            filter={simplified ? undefined : `url(#${floorGlowBlurId})`}
          />
          <ellipse
            cx={orbX}
            cy={floorY}
            rx={contactGlowRx * 0.48}
            ry={contactGlowRy * 0.45}
            fill={COLORS.floorCore}
            style={{ opacity: COLORS.floorCoreOpacity }}
          />
        </g>
      </g>
    </g>
  );
});
