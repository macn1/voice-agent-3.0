import { memo } from 'react';
import { COLORS, HELIX_CONFIG, HELIX_CROSSING_X, HELIX_STRANDS, PARALLAX, SCENE_VIEWBOX } from './config';

function evalHelixY(strand, x, t, pointer, intensity, activeRightSpan) {
  const { orbX, orbY, orbD } = SCENE_VIEWBOX;
  const { leftSpan, crossingHalfWave, baseAmp } = HELIX_CONFIG;
  const omega = (Math.PI * 2) / strand.flowPeriod;
  const dx = x - orbX;

  // Asymmetric smooth envelope peaking smoothly at dx = 0 (sphere center)
  const sideFrac = dx <= 0 ? (dx + leftSpan) / leftSpan : Math.max(0, 1 - dx / activeRightSpan);
  const edgeTaper = Math.pow(Math.sin((Math.PI * 0.5) * sideFrac), 1.15);

  // Ease-in-out organic sine sway (9-13s period) + delicate spatial ripple
  const slowSway = 0.25 * Math.sin(t * omega + strand.travelPhase);
  const theta = (dx / crossingHalfWave) * (Math.PI / 2) + strand.helixPhase + slowSway;
  const ripple = 0.14 * Math.sin((dx / (0.85 * orbD)) * Math.PI - t * omega + strand.travelPhase);

  let bend = 0;
  if (pointer?.pointerActive) {
    const pdx = x - pointer.svgX;
    const dist = Math.abs(pdx);
    if (dist < PARALLAX.ribbonBendRadius) {
      const falloff = Math.cos((dist / PARALLAX.ribbonBendRadius) * (Math.PI / 2));
      const dy = Math.max(-120, Math.min(120, pointer.svgY - orbY));
      bend = (dy / 120) * PARALLAX.ribbonBendStrength * falloff * falloff;
    }
  }

  const hoverBoost = 1 + (pointer?.hoverEnergy ?? 0) * 0.12 + (pointer?.burst ?? 0) * 0.16;
  return (
    orbY +
    strand.yOffset +
    (Math.cos(theta) + ripple) * baseAmp * strand.ampScale * edgeTaper * hoverBoost * intensity +
    bend
  );
}

/**
 * Generates a smooth double-helix S-curve SVG path extending `leftSpan` (`2.3D`)
 * to the left of `orbX` and `rightSpan` (`4.6D` desktop, `2.3D` tablet/mobile)
 * to the right, narrowing near crossings and tapering to 0 at both ends.
 */
export function buildHelixPath(strand, t, pointer, simplified, intensity = 1, showTail = true) {
  const { orbX } = SCENE_VIEWBOX;
  const { leftSpan, rightSpan, compactRightSpan } = HELIX_CONFIG;
  const activeRightSpan = showTail ? rightSpan : compactRightSpan;
  const startX = orbX - leftSpan;
  const spanWidth = leftSpan + activeRightSpan;
  const steps = simplified ? 44 : 108;
  const pts = [];

  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const x = startX + u * spanWidth;
    pts.push([x, evalHelixY(strand, x, t, pointer, intensity, activeRightSpan)]);
  }

  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i += 1) {
    const xc = ((pts[i][0] + pts[i + 1][0]) * 0.5).toFixed(1);
    const yc = ((pts[i][1] + pts[i + 1][1]) * 0.5).toFixed(1);
    d += ` Q ${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${xc} ${yc}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
  return d;
}

/**
 * Updates all helix strand refs, white highlight offsets, and ~8s light sweep
 * directly inside the rAF loop.
 */
export function updateRibbons(
  groupRef,
  glowGroupRef,
  pathRefs,
  t,
  pointer,
  simplified,
  intensity,
  showTail = true,
) {
  if (groupRef.current) {
    const px = (pointer?.smoothX ?? 0) * PARALLAX.ribbonOffset.x;
    const py = (pointer?.smoothY ?? 0) * PARALLAX.ribbonOffset.y;
    groupRef.current.setAttribute('transform', `translate(${px.toFixed(2)}, ${py.toFixed(2)})`);
  }

  if (glowGroupRef.current) {
    const glowScale = 0.86 + (pointer?.hoverEnergy ?? 0) * 0.14 + (pointer?.burst ?? 0) * 0.14;
    glowGroupRef.current.setAttribute('opacity', Math.min(1, glowScale).toFixed(3));
  }

  // Slow ~8s left-to-right ribbon light sweep
  const sweepProg = ((t / HELIX_CONFIG.sweepPeriod) % 1 + 1) % 1;
  const sweepOffsetOuter = 18 - sweepProg * 118;
  const sweepOffsetInner = 8 - sweepProg * 108;

  const strands = simplified ? HELIX_STRANDS.filter((s) => s.keepTablet) : HELIX_STRANDS;
  for (const strand of strands) {
    const entry = pathRefs.current[strand.id];
    if (!entry) continue;
    const d = buildHelixPath(strand, t, pointer, simplified, intensity, showTail);
    entry.glow?.setAttribute('d', d);
    entry.mid?.setAttribute('d', d);
    entry.core?.setAttribute('d', d);
    entry.highlight?.setAttribute('d', d);

    if (entry.sweepOuter) {
      entry.sweepOuter.setAttribute('d', d);
      if (t > 0) {
        entry.sweepOuter.setAttribute('stroke-dashoffset', sweepOffsetOuter.toFixed(2));
        entry.sweepOuter.setAttribute('opacity', '0.18');
      } else {
        entry.sweepOuter.setAttribute('opacity', '0');
      }
    }
    if (entry.sweepInner) {
      entry.sweepInner.setAttribute('d', d);
      if (t > 0) {
        entry.sweepInner.setAttribute('stroke-dashoffset', sweepOffsetInner.toFixed(2));
        entry.sweepInner.setAttribute('opacity', '0.36');
      } else {
        entry.sweepInner.setAttribute('opacity', '0');
      }
    }
  }

  if (pathRefs.current.crossings?.length) {
    const { orbX, orbD } = SCENE_VIEWBOX;
    const activeRightSpan = showTail ? HELIX_CONFIG.rightSpan : HELIX_CONFIG.compactRightSpan;
    for (let i = 0; i < HELIX_CROSSING_X.length; i += 1) {
      const node = pathRefs.current.crossings[i];
      if (!node) continue;
      const cx = orbX + HELIX_CROSSING_X[i] * orbD;
      const cy = evalHelixY(HELIX_STRANDS[i % 2], cx, t, pointer, intensity, activeRightSpan);
      node.setAttribute('cy', cy.toFixed(1));
    }
  }
}

/**
 * Luminous gold double-helix ribbon crossing through the lenses & sphere and
 * continuing behind and past the login card on desktop:
 * - Wide soft glow sheets (userSpaceOnUse 12px blur, desktop only; multiply in light / screen in dark)
 * - Soft gold/amber mid bands (no SVG filter)
 * - Saturated gold-to-amber gradient cores (normal in light / screen in dark)
 * - 0.6px crisp white edge highlight offset 0.8px above main cores (visible in light)
 * - Slow ~8s left-to-right specular sweep
 */
export const Ribbons = memo(function Ribbons({
  uid,
  groupRef,
  glowGroupRef,
  pathRefs,
  simplified = false,
  showTail = true,
  intensity = 1,
}) {
  const { orbX, orbY, orbD } = SCENE_VIEWBOX;
  const { leftSpan, rightSpan, compactRightSpan, glowBlur, midBlur, highlightOffsetY, highlightWidth } = HELIX_CONFIG;
  const activeRightSpan = showTail ? rightSpan : compactRightSpan;
  const startX = orbX - leftSpan;
  const spanWidth = leftSpan + activeRightSpan;
  const fadeInPct = `${((0.68 * orbD) / spanWidth) * 100}%`;
  const fadeOutPct = `${(1 - (0.85 * orbD) / spanWidth) * 100}%`;
  const centerPct = `${((leftSpan / spanWidth) * 100).toFixed(1)}%`;

  const strands = simplified ? HELIX_STRANDS.filter((s) => s.keepTablet) : HELIX_STRANDS;

  const goldGradId = `${uid}-ribbon-gold-grad`;
  const crossingGlowId = `${uid}-helix-crossing`;
  const fadeMaskId = `${uid}-helix-mask`;
  const fadeGradId = `${uid}-helix-fade`;
  const blurId = `${uid}-helix-blur`;
  const midBlurId = `${uid}-helix-mid-blur`;
  const maskPadX = 180;
  const filterY = orbY - 175;
  const filterH = 350;

  return (
    <g pointerEvents="none">
      <defs>
        <linearGradient
          id={goldGradId}
          gradientUnits="userSpaceOnUse"
          x1={startX}
          y1="0"
          x2={startX + spanWidth}
          y2="0"
        >
          <stop offset="0%" stopColor={COLORS.ribbonGoldStart} />
          <stop offset={centerPct} stopColor={COLORS.ribbonGoldMid} />
          <stop offset="100%" stopColor={COLORS.ribbonGoldEnd} />
        </linearGradient>

        <radialGradient id={crossingGlowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="45%" stopColor="#ffffff" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={fadeGradId} gradientUnits="userSpaceOnUse" x1={startX} y1="0" x2={startX + spanWidth} y2="0">
          <stop offset="0%" stopColor="#000000" />
          <stop offset={fadeInPct} stopColor="#ffffff" />
          <stop offset={fadeOutPct} stopColor="#ffffff" />
          <stop offset="100%" stopColor="#000000" />
        </linearGradient>

        <mask
          id={fadeMaskId}
          maskUnits="userSpaceOnUse"
          x={startX - maskPadX}
          y={filterY}
          width={spanWidth + maskPadX * 2}
          height={filterH}
        >
          <rect
            x={startX - maskPadX}
            y={filterY}
            width={spanWidth + maskPadX * 2}
            height={filterH}
            fill={`url(#${fadeGradId})`}
          />
        </mask>

        {/* userSpaceOnUse filters covering full ribbon band + 100px vertical safety margin so nothing clips */}
        {!simplified && (
          <>
            <filter
              id={blurId}
              filterUnits="userSpaceOnUse"
              x={startX - maskPadX}
              y={filterY}
              width={spanWidth + maskPadX * 2}
              height={filterH}
            >
              <feGaussianBlur stdDeviation={glowBlur} />
            </filter>
            <filter
              id={midBlurId}
              filterUnits="userSpaceOnUse"
              x={startX - maskPadX}
              y={filterY}
              width={spanWidth + maskPadX * 2}
              height={filterH}
            >
              <feGaussianBlur stdDeviation={midBlur} />
            </filter>
          </>
        )}
      </defs>

      <g mask={`url(#${fadeMaskId})`}>
        <g ref={groupRef}>
          {/* Wide soft glow sheets (blur applied ONLY to these wide sheets on desktop) */}
          {!simplified && (
            <g ref={glowGroupRef} opacity="0.86">
              {strands.map((strand) => {
                const initialD = buildHelixPath(strand, 0, null, simplified, intensity, showTail);
                return (
                  <path
                    key={`${strand.id}-glow`}
                    ref={(el) => {
                      if (!pathRefs.current[strand.id]) pathRefs.current[strand.id] = {};
                      pathRefs.current[strand.id].glow = el;
                    }}
                    d={initialD}
                    fill="none"
                    stroke={COLORS.ribbonSheet}
                    strokeWidth={strand.glowWidth}
                    strokeLinecap="round"
                    filter={`url(#${blurId})`}
                    style={{
                      mixBlendMode: COLORS.ribbonSheetBlend,
                      opacity: `calc(${strand.glowOpacity} * var(--orb-sheet-opacity))`,
                    }}
                  />
                );
              })}
            </g>
          )}

          {/* Softened 2px-blurred mid bands + crisp luminous ribbon cores + upper highlight + sweep */}
          <g style={{ opacity: COLORS.bloomOpacity }}>
            <g filter={simplified ? undefined : `url(#${midBlurId})`}>
              {strands.map((strand) => {
                const initialD = buildHelixPath(strand, 0, null, simplified, intensity, showTail);
                return (
                  <path
                    key={`${strand.id}-mid`}
                    ref={(el) => {
                      if (!pathRefs.current[strand.id]) pathRefs.current[strand.id] = {};
                      pathRefs.current[strand.id].mid = el;
                    }}
                    d={initialD}
                    fill="none"
                    stroke={COLORS.ribbonMid}
                    strokeWidth={strand.midWidth}
                    strokeLinecap="round"
                    style={{
                      mixBlendMode: COLORS.ribbonBlend,
                      opacity: `calc(${strand.midOpacity} * var(--orb-mid-opacity-scale))`,
                    }}
                  />
                );
              })}
            </g>

            {strands.map((strand) => {
              const initialD = buildHelixPath(strand, 0, null, simplified, intensity, showTail);
              const isMain = strand.role === 'main';
              const mainWidth =
                strand.id === 'helix-main-a'
                  ? COLORS.mainCoreWidth
                  : 'calc(var(--orb-main-core-width) * 0.94)';
              return (
                <g key={strand.id}>
                  <path
                    ref={(el) => {
                      if (!pathRefs.current[strand.id]) pathRefs.current[strand.id] = {};
                      pathRefs.current[strand.id].core = el;
                    }}
                    d={initialD}
                    fill="none"
                    stroke={isMain ? `url(#${goldGradId})` : COLORS.ribbonComp}
                    strokeWidth={strand.coreWidth}
                    data-main-ribbon={isMain ? 'true' : undefined}
                    strokeLinecap="round"
                    style={{
                      mixBlendMode: COLORS.ribbonBlend,
                      opacity: isMain ? COLORS.mainCoreOpacity : COLORS.compOpacity,
                      strokeWidth: isMain ? mainWidth : undefined,
                    }}
                  />

                  {isMain && (
                    <>
                      {/* 0.6px white top-edge highlight offset 0.8px above core */}
                      <path
                        ref={(el) => {
                          if (!pathRefs.current[strand.id]) pathRefs.current[strand.id] = {};
                          pathRefs.current[strand.id].highlight = el;
                        }}
                        d={initialD}
                        transform={`translate(0, ${highlightOffsetY})`}
                        fill="none"
                        stroke={COLORS.ribbonCore}
                        strokeWidth={highlightWidth}
                        strokeLinecap="round"
                        style={{ opacity: COLORS.ribbonHighlightOpacity }}
                      />

                      {/* Feathered ~8s left-to-right traveling light shimmer (desktop only) */}
                      {!simplified && (
                        <>
                          <path
                            ref={(el) => {
                              if (!pathRefs.current[strand.id]) pathRefs.current[strand.id] = {};
                              pathRefs.current[strand.id].sweepOuter = el;
                            }}
                            d={initialD}
                            pathLength="100"
                            fill="none"
                            stroke={COLORS.ribbonSweep}
                            strokeWidth={strand.coreWidth * 1.4}
                            strokeLinecap="round"
                            strokeDasharray="18 82"
                            opacity="0"
                          />
                          <path
                            ref={(el) => {
                              if (!pathRefs.current[strand.id]) pathRefs.current[strand.id] = {};
                              pathRefs.current[strand.id].sweepInner = el;
                            }}
                            d={initialD}
                            pathLength="100"
                            fill="none"
                            stroke={COLORS.ribbonSweep}
                            strokeWidth={strand.coreWidth * 0.85}
                            strokeLinecap="round"
                            strokeDasharray="8 92"
                            opacity="0"
                          />
                        </>
                      )}
                    </>
                  )}
                </g>
              );
            })}

            {/* Soft 18px white light spots where strands cross glass planes */}
            {!simplified && (
              <g style={{ opacity: COLORS.crossingOpacity }}>
                {HELIX_CROSSING_X.map((offset, idx) => {
                  const cx = orbX + offset * orbD;
                  const cy = evalHelixY(HELIX_STRANDS[idx % 2], cx, 0, null, intensity, activeRightSpan);
                  return (
                    <circle
                      key={`crossing-${idx}`}
                      ref={(el) => {
                        if (!pathRefs.current.crossings) pathRefs.current.crossings = [];
                        pathRefs.current.crossings[idx] = el;
                      }}
                      cx={cx}
                      cy={cy}
                      r={9}
                      fill={`url(#${crossingGlowId})`}
                    />
                  );
                })}
              </g>
            )}
          </g>
        </g>
      </g>
    </g>
  );
});
