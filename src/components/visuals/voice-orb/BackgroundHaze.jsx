import { memo } from 'react';
import { COLORS, SCENE_VIEWBOX } from './config';

/**
 * Soft radial studio glow behind the sphere & lenses so the scene
 * blends cleanly into the page with no visible rectangular edge.
 */
export const BackgroundHaze = memo(function BackgroundHaze({ uid, showHaze = true }) {
  const { orbX, orbY } = SCENE_VIEWBOX;
  const gradId = `${uid}-haze-grad`;

  if (!showHaze) return null;

  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id={gradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={COLORS.hazeCore} />
          <stop offset="52%" stopColor={COLORS.hazeMid} />
          <stop offset="100%" stopColor={COLORS.hazeMid} stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx={orbX} cy={orbY + 14} rx="540" ry="215" fill={`url(#${gradId})`} />
    </g>
  );
});
