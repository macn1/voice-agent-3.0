import { memo } from 'react';
import { COLORS, LENSES, LENS_COUNT, LENS_MOTION, LENS_TAIL, PARALLAX, SCENE_VIEWBOX } from './config';
import { LensIcon } from './LensIcons';

function animateSingleLens(lens, el, rimEl, t, pointer, intensity) {
  if (!el) return;

  const omegaY = (Math.PI * 2) / lens.floatPeriod;
  const omegaS = (Math.PI * 2) / lens.scalePeriod;
  const dyFloat = Math.sin(t * omegaY + lens.phase) * lens.floatAmp * intensity;
  const scaleX =
    t === 0
      ? 1
      : LENS_MOTION.scaleCenter + LENS_MOTION.scaleAmp * Math.sin(t * omegaS + lens.phase * 1.4);

  const px = (pointer?.smoothX ?? 0) * PARALLAX.lensOffset.x * lens.depth;
  const py = (pointer?.smoothY ?? 0) * PARALLAX.lensOffset.y * lens.depth;

  let leanX = 0;
  let leanY = 0;
  let proximity = 0;
  if (pointer?.pointerActive && !lens.isTail) {
    const dx = lens.cx - pointer.svgX;
    const dy = lens.cy - pointer.svgY;
    const dist = Math.hypot(dx, dy);
    if (dist > 1 && dist < PARALLAX.lensCursorRadius) {
      proximity = 1 - dist / PARALLAX.lensCursorRadius;
      const push = proximity * proximity * PARALLAX.lensLeanStrength;
      leanX = (dx / dist) * push;
      leanY = (dy / dist) * (push * 0.45);
    }
  }

  const tx = px + leanX;
  const ty = dyFloat + py + leanY;
  el.setAttribute(
    'transform',
    `translate(${(lens.cx + tx).toFixed(2)}, ${(lens.cy + ty).toFixed(2)}) scale(${scaleX.toFixed(4)}, 1) translate(${-lens.cx}, ${-lens.cy})`,
  );

  if (rimEl) {
    const baseOp = lens.isTail ? 0.52 : 0.94;
    const rimOp = baseOp + proximity * 0.06;
    rimEl.setAttribute('stroke-opacity', Math.min(1, rimOp).toFixed(3));
  }
}

/**
 * Updates floating glass pearl lenses:
 * - smooth vertical float (6-12px, 5-8s period)
 * - horizontal perspective width breathing (0.94..1.04 over 6-9s)
 * - smooth parallax & cursor-away lean + rim brightening
 */
export function updateLenses(lensRefs, rimRefs, maxPerSide, t, pointer, intensity = 1, showTail = false) {
  for (const lens of LENSES) {
    if (lens.index >= maxPerSide) continue;
    animateSingleLens(lens, lensRefs.current[lens.id], rimRefs.current[lens.id], t, pointer, intensity);
  }

  if (showTail) {
    for (const lens of LENS_TAIL) {
      animateSingleLens(lens, lensRefs.current[lens.id], rimRefs.current[lens.id], t, pointer, intensity);
    }
  }
}

/**
 * Floating vertical glass pearl lenses flanking the central sphere, plus optional
 * faint tiny right-tail lenses on desktop (`>=1024px`).
 */
export const Lenses = memo(function Lenses({
  uid,
  lensRefs,
  rimRefs,
  maxPerSide = LENS_COUNT.desktop,
  showIcons = true,
  showTail = false,
  simplified = false,
}) {
  const { orbX, orbY, orbD } = SCENE_VIEWBOX;
  const mainOrdered = LENSES.filter((l) => l.index < maxPerSide).sort((a, b) => b.index - a.index);
  const ordered = showTail ? [...mainOrdered, ...LENS_TAIL] : mainOrdered;

  const bodyGradId = `${uid}-lens-body`;
  const refractGradId = `${uid}-lens-refract`;
  const bevelGradId = `${uid}-lens-bevel`;
  const streakGradId = `${uid}-lens-streak`;
  const rimGradId = `${uid}-lens-rim`;
  const shadowBlurId = `${uid}-lens-shadow-blur`;
  const streakBlurId = `${uid}-lens-streak-blur`;
  const shadowFilterX = orbX - orbD * 1.75;
  const shadowFilterY = orbY - orbD * 0.85;
  const shadowFilterW = orbD * 3.5;
  const shadowFilterH = orbD * 1.7;

  return (
    <g pointerEvents="none">
      <defs>
        <linearGradient id={bodyGradId} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor={COLORS.lensFillTop} />
          <stop offset="50%" stopColor={COLORS.lensFillCenter} />
          <stop offset="100%" stopColor={COLORS.lensFillBottom} />
        </linearGradient>

        <linearGradient id={refractGradId} x1="50%" y1="64%" x2="50%" y2="100%">
          <stop offset="0%" stopColor={COLORS.lensRefract} stopOpacity="0" />
          <stop offset="100%" stopColor={COLORS.lensRefract} stopOpacity="1" />
        </linearGradient>

        <linearGradient id={bevelGradId} x1="10%" y1="6%" x2="72%" y2="75%">
          <stop offset="0%" stopColor={COLORS.lensBevel} stopOpacity="1" />
          <stop offset="48%" stopColor={COLORS.lensBevel} stopOpacity="0.22" />
          <stop offset="100%" stopColor={COLORS.lensBevel} stopOpacity="0" />
        </linearGradient>

        <linearGradient id={streakGradId} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor={COLORS.lensStreak} stopOpacity="0" />
          <stop offset="30%" stopColor={COLORS.lensStreak} stopOpacity="1" />
          <stop offset="70%" stopColor={COLORS.lensStreak} stopOpacity="1" />
          <stop offset="100%" stopColor={COLORS.lensStreak} stopOpacity="0" />
        </linearGradient>

        {/* Directional top-left white to bottom-right warm gold edge rim */}
        <linearGradient id={rimGradId} x1="12%" y1="8%" x2="88%" y2="92%">
          <stop offset="0%" stopColor={COLORS.lensRimCream} stopOpacity="1" />
          <stop offset="52%" stopColor={COLORS.lensRimGold} stopOpacity="0.88" />
          <stop offset="100%" stopColor={COLORS.lensRimGold} stopOpacity="1" />
        </linearGradient>

        {!simplified && (
          <>
            <filter
              id={shadowBlurId}
              filterUnits="userSpaceOnUse"
              x={shadowFilterX}
              y={shadowFilterY}
              width={shadowFilterW}
              height={shadowFilterH}
            >
              <feGaussianBlur stdDeviation="8" />
            </filter>
            <filter
              id={streakBlurId}
              filterUnits="userSpaceOnUse"
              x={shadowFilterX}
              y={shadowFilterY}
              width={orbD * 5.6}
              height={shadowFilterH}
            >
              <feGaussianBlur stdDeviation="1.5" />
            </filter>
          </>
        )}
      </defs>

      {ordered.map((lens) => {
        const iconSize = Math.max(10.5, Math.min(15, lens.rx * 0.62));
        const streakH = lens.ry * 1.32;
        return (
          <g
            key={lens.id}
            ref={(el) => {
              lensRefs.current[lens.id] = el;
            }}
            opacity={lens.opacity}
          >
            {/* Soft contact shadow offset below each optical lens */}
            {!simplified && !lens.isTail && (
              <ellipse
                cx={lens.cx}
                cy={lens.cy + 6}
                rx={lens.rx * 0.9}
                ry={lens.ry * 0.9}
                fill={COLORS.lensShadow}
                filter={`url(#${shadowBlurId})`}
              />
            )}

            {/* Vertical translucent glass disc fill */}
            <ellipse cx={lens.cx} cy={lens.cy} rx={lens.rx} ry={lens.ry} fill={`url(#${bodyGradId})`} />

            {/* Subtle warm champagne bottom refraction inside glass disc */}
            <ellipse
              cx={lens.cx}
              cy={lens.cy}
              rx={Math.max(2, lens.rx - 0.8)}
              ry={Math.max(4, lens.ry - 0.8)}
              fill={`url(#${refractGradId})`}
            />

            {/* Blurred 2px vertical specular streak near the lit side */}
            <rect
              x={lens.cx - lens.rx * 0.42 - 1}
              y={lens.cy - streakH / 2}
              width="2"
              height={streakH}
              rx="1"
              fill={`url(#${streakGradId})`}
              filter={simplified ? undefined : `url(#${streakBlurId})`}
              style={{ opacity: COLORS.lensStreakOpacity }}
            />

            {/* Lit-side-only 0.5px inner bevel gleam */}
            <ellipse
              cx={lens.cx}
              cy={lens.cy}
              rx={Math.max(2, lens.rx - 1.8)}
              ry={Math.max(4, lens.ry - 1.8)}
              fill="none"
              stroke={`url(#${bevelGradId})`}
              strokeWidth="0.5"
            />

            {/* Razor-thin optical glass rim */}
            <ellipse
              ref={(el) => {
                rimRefs.current[lens.id] = el;
              }}
              cx={lens.cx}
              cy={lens.cy}
              rx={lens.rx - 0.45}
              ry={lens.ry - 0.45}
              fill="none"
              stroke={`url(#${rimGradId})`}
              strokeWidth="0.8"
              style={{ strokeWidth: lens.isTail ? '0.65px' : COLORS.lensRimWidth }}
              strokeOpacity={lens.isTail ? '0.52' : '0.96'}
              data-lens-rim="true"
            />

            {/* Decorative inline Lucide icon centered at ribbon height */}
            {showIcons && lens.icon && (
              <LensIcon
                name={lens.icon}
                cx={lens.cx}
                cy={lens.cy}
                size={iconSize}
                color={COLORS.lensIcon}
                opacity={COLORS.lensIconOpacity}
              />
            )}
          </g>
        );
      })}
    </g>
  );
});
