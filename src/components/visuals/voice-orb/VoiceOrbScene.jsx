import { useCallback, useId, useMemo, useRef } from 'react';
import { useMediaQuery } from '../../motion';
import { BackgroundHaze } from './BackgroundHaze';
import { LENS_COUNT, SCENE_VIEWBOX, VARIANTS } from './config';
import { Lenses, updateLenses } from './Lenses';
import { Orb, updateOrb } from './Orb';
import { Reflection, updateReflection } from './Reflection';
import { Ribbons, updateRibbons } from './Ribbons';
import { HaloCore, updateHaloCore } from './HaloCore';
import { useAnimationLoop } from './hooks/useAnimationLoop';
import { usePointerParallax } from './hooks/usePointerParallax';
import { useReducedMotion } from './hooks/useReducedMotion';
import './voice-orb.css';

/**
 * Fully vector, mouse-reactive voice orb + glass pearl lenses scene.
 * Decorative only (`aria-hidden="true"`). Never blocks clicks outside the sphere hit area.
 */
export function VoiceOrbScene({
  size,
  aspect,
  intensity = 1,
  interactive = true,
  paused = false,
  variant = 'login',
  simplified: simplifiedProp,
  className = '',
}) {
  const uid = useId().replace(/:/g, '');
  const sceneRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const isTablet = useMediaQuery('(max-width: 1023px)');
  const isMobile = useMediaQuery('(max-width: 599px)');
  const simplified = simplifiedProp ?? isTablet;

  const maxPerSide = isMobile ? LENS_COUNT.mobile : simplified ? LENS_COUNT.tablet : LENS_COUNT.desktop;
  const showIcons = !isMobile;
  const showStreaks = !isMobile;
  const showTail = !simplified;

  const vbX = showTail ? 0 : Math.round(SCENE_VIEWBOX.orbX - SCENE_VIEWBOX.orbD * 2.3);
  const vbW = showTail ? SCENE_VIEWBOX.width : Math.round(SCENE_VIEWBOX.orbD * 4.6);
  const resolvedAspect = aspect ?? `${vbW} / ${SCENE_VIEWBOX.height}`;

  const variantCfg = useMemo(() => VARIANTS[variant] ?? VARIANTS.login, [variant]);
  const effectiveIntensity = intensity * variantCfg.intensity;

  // Imperative DOM refs updated inside the rAF loop (zero React re-renders per frame).
  const ribbonGroupRef = useRef(null);
  const ribbonGlowGroupRef = useRef(null);
  const ribbonPathRefs = useRef({});
  const orbGroupRef = useRef(null);
  const haloRef = useRef(null);
  const rippleRef = useRef(null);
  const coreGlowRef = useRef(null);
  const haloRingRefs = useRef([]);
  const coreRippleRef = useRef(null);
  const lensRefs = useRef({});
  const lensRimRefs = useRef({});
  const reflectionGroupRef = useRef(null);
  const floorGlowRef = useRef(null);

  const { handlers, stepPointer } = usePointerParallax(sceneRef, {
    interactive,
    reducedMotion,
  });

  const onFrame = useCallback(
    (t, dt) => {
      const pointer = reducedMotion ? null : stepPointer(t, dt);
      updateLenses(lensRefs, lensRimRefs, maxPerSide, t, pointer, effectiveIntensity, showTail);
      updateOrb(orbGroupRef, haloRef, rippleRef, t, pointer, variantCfg.orbScale);
      updateHaloCore(coreGlowRef, haloRingRefs, coreRippleRef, t, pointer, effectiveIntensity);
      updateRibbons(ribbonGroupRef, ribbonGlowGroupRef, ribbonPathRefs, t, pointer, simplified, effectiveIntensity, showTail);
      if (variantCfg.showFloor) {
        updateReflection(reflectionGroupRef, floorGlowRef, t, pointer);
      }
    },
    [effectiveIntensity, maxPerSide, reducedMotion, showTail, simplified, stepPointer, variantCfg.orbScale, variantCfg.showFloor],
  );

  useAnimationLoop(sceneRef, onFrame, { paused, reducedMotion });

  const containerStyle = {
    aspectRatio: resolvedAspect,
    ...(size ? { width: typeof size === 'number' ? `${size}px` : size } : null),
  };

  return (
    <div
      ref={sceneRef}
      className={`voice-orb-scene ${className}`.trim()}
      style={containerStyle}
      aria-hidden="true"
      onTouchMove={interactive && !reducedMotion ? handlers.onTouchMove : undefined}
    >
      <svg
        className="voice-orb-svg"
        viewBox={`${vbX} 0 ${vbW} ${SCENE_VIEWBOX.height}`}
        preserveAspectRatio="xMidYMid meet"
        role="presentation"
      >
        <BackgroundHaze uid={uid} showHaze={variantCfg.showHaze} />

        <Reflection
          uid={uid}
          reflectionGroupRef={reflectionGroupRef}
          floorGlowRef={floorGlowRef}
          showFloor={variantCfg.showFloor}
          maxPerSide={maxPerSide}
          showStreaks={showStreaks}
          simplified={simplified}
        />

        <Lenses
          uid={uid}
          lensRefs={lensRefs}
          rimRefs={lensRimRefs}
          maxPerSide={maxPerSide}
          showIcons={showIcons}
          showTail={showTail}
          simplified={simplified}
        />

        <Orb
          uid={uid}
          orbGroupRef={orbGroupRef}
          haloRef={haloRef}
          rippleRef={rippleRef}
          interactive={interactive && !reducedMotion}
          simplified={simplified}
          handlers={handlers}
        >
          <HaloCore
            uid={uid}
            coreGlowRef={coreGlowRef}
            ringRefs={haloRingRefs}
            coreRippleRef={coreRippleRef}
            intensity={effectiveIntensity}
          />
        </Orb>

        {/* Gold double-helix crosses smoothly through lenses & sphere and trails behind card on desktop */}
        <Ribbons
          uid={uid}
          groupRef={ribbonGroupRef}
          glowGroupRef={ribbonGlowGroupRef}
          pathRefs={ribbonPathRefs}
          simplified={simplified}
          showTail={showTail}
          intensity={effectiveIntensity}
        />
      </svg>
    </div>
  );
}

export default VoiceOrbScene;
