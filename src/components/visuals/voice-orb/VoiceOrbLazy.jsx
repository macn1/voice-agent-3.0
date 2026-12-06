import { Suspense, lazy } from 'react';
import { SCENE_VIEWBOX } from './config';
import './voice-orb.css';

const LazyVoiceOrbScene = lazy(() => import('./VoiceOrbScene'));

export function VoiceOrbPlaceholder({ size, aspect = `${SCENE_VIEWBOX.width} / ${SCENE_VIEWBOX.height}`, className = '' }) {
  const style = {
    aspectRatio: aspect,
    ...(size ? { width: typeof size === 'number' ? `${size}px` : size } : null),
  };
  return <div className={`voice-orb-placeholder ${className}`.trim()} style={style} aria-hidden="true" />;
}

/**
 * Lazy-loaded wrapper for VoiceOrbScene so auth forms become interactive
 * immediately while the vector scene chunk loads behind a soft gradient placeholder.
 */
export function VoiceOrbLazy(props) {
  const fallback = <VoiceOrbPlaceholder size={props.size} aspect={props.aspect} className={props.className} />;
  return (
    <Suspense fallback={fallback}>
      <LazyVoiceOrbScene {...props} />
    </Suspense>
  );
}

export { LazyVoiceOrbScene };
