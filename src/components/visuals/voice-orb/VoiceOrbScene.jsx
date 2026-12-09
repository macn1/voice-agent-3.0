import { useId, useRef } from 'react';
import { useMediaQuery } from '../../motion';
import { useAnimationLoop } from './hooks/useAnimationLoop';
import { usePointerParallax } from './hooks/usePointerParallax';
import { useReducedMotion } from './hooks/useReducedMotion';

const WIDTH = 1158;
const HEIGHT = 590;
const CENTER_X = 592;
const CENTER_Y = HEIGHT / 2;
const RADIUS = 150;
const OUTER_RING = 251;
const TAU = Math.PI * 2;
const wavePoints = Array.from({ length: 97 }, (_, index) => WIDTH * index / 96);

function cycle(time, duration) {
  return TAU * (time % duration) / duration;
}

function wavePaths(time) {
  const primary = cycle(time, 7);
  const secondary = cycle(time, 10);
  const envelope = cycle(time, 12);
  const paths = { front: [], back: [], edge: [] };

  for (const x of wavePoints) {
    const amplitude = 44 + 16 * Math.exp(-(((x - 850) / 235) ** 2));
    const front = CENTER_Y - 7 - amplitude * (1 + 0.1 * Math.sin(primary)) *
      Math.sin(x / 85 + 0.42 + 0.24 * Math.sin(primary + 0.3));
    const back = CENTER_Y + 12 + 35 * (1 + 0.1 * Math.sin(secondary + 0.9)) *
      Math.sin(x / 69 + 0.6 + 0.26 * Math.sin(secondary + 1.8));
    // Brief swells at either end give the acoustic envelope its uneven silhouette.
    const left = Math.exp(-(((x - 225) / 112) ** 2));
    const right = Math.exp(-(((x - 940) / 122) ** 2));
    const edge = back + (1 + 0.09 * Math.sin(envelope)) * (
      108 * left * Math.sin((x - 223) / 32 + 0.2 * Math.sin(envelope)) +
      106 * right * Math.sin((x - 943) / 34 + 0.25 * Math.sin(envelope + 1.7))
    );

    paths.front.push(`${x.toFixed(1)} ${front.toFixed(1)}`);
    paths.back.push(`${x.toFixed(1)} ${back.toFixed(1)}`);
    paths.edge.push(`${x.toFixed(1)} ${edge.toFixed(1)}`);
  }

  return {
    front: `M${paths.front.join(' L')}`,
    back: `M${paths.back.join(' L')}`,
    edge: `M${paths.edge.join(' L')}`,
    envelope: `M${paths.back.join(' L')} L${paths.edge.reverse().join(' L')} Z`,
  };
}

const restingWaves = wavePaths(0);

function OrbitalArc({ start, end, highlightId, groupRef }) {
  const point = (angle) => [
    OUTER_RING * Math.cos(angle * Math.PI / 180),
    OUTER_RING * Math.sin(angle * Math.PI / 180),
  ];
  const [x1, y1] = point(start);
  const [x2, y2] = point(end);

  return (
    <g ref={groupRef}>
      <path
        d={`M${x1} ${y1} A${OUTER_RING} ${OUTER_RING} 0 0 ${start < end ? 1 : 0} ${x2} ${y2}`}
        fill="none"
        stroke="var(--login-accent)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx={x1} cy={y1} r="14" fill={`url(#${highlightId})`} />
      <circle cx={x1} cy={y1} r="4.3" fill="var(--orb-halo-core)" />
      <circle cx={x2} cy={y2} r="3" fill="var(--au-color-warm-amber-hi)" />
    </g>
  );
}

/** Decorative glass and acoustic waves, painted by a single visibility-aware loop. */
export default function VoiceOrbScene() {
  const uid = useId();
  const paint = (name) => `url(#${uid}-${name})`;
  const scene = useRef(null);
  const front = useRef(null);
  const back = useRef(null);
  const edge = useRef(null);
  const envelope = useRef(null);
  const orbit = useRef(null);
  const orb = useRef(null);
  const firstArc = useRef(null);
  const secondArc = useRef(null);
  const light = useRef(null);

  const reducedMotion = useReducedMotion();
  const desktop = useMediaQuery('(min-width: 1024px)');
  const finePointer = useMediaQuery('(pointer: fine)');
  const interactive = desktop && finePointer && !reducedMotion;
  const { stepPointer } = usePointerParallax(scene, { interactive, reducedMotion });

  useAnimationLoop(scene, (time, delta) => {
    const waves = time === 0 ? restingWaves : wavePaths(time);

    front.current.setAttribute('d', waves.front);
    back.current.setAttribute('d', waves.back);
    edge.current.setAttribute('d', waves.edge);
    envelope.current.setAttribute('d', waves.envelope);

    const pointer = interactive ? stepPointer(time, delta) : null;
    const pointerLength = Math.max(1, Math.hypot(pointer?.smoothX ?? 0, pointer?.smoothY ?? 0));
    const maxOffset = pointer?.hasPointerMoved ? Math.min(8, 8 * WIDTH / scene.current.clientWidth) : 0;
    const offset = maxOffset / pointerLength;
    orbit.current.setAttribute('transform', `translate(${CENTER_X + (pointer?.smoothX ?? 0) * offset} ${CENTER_Y + (pointer?.smoothY ?? 0) * offset})`);

    orb.current.setAttribute('transform', `scale(${1 + 0.015 * Math.sin(cycle(time, 7.5))})`);
    firstArc.current.setAttribute('transform', `rotate(${360 * (time % 26) / 26})`);
    secondArc.current.setAttribute('transform', `rotate(${-360 * (time % 36) / 36})`);
    const pulse = Math.cos(cycle(time, 3.5));
    light.current.setAttribute('transform', `scale(${1 + 0.15 * pulse})`);
    light.current.setAttribute('opacity', 0.825 + 0.175 * pulse);
  }, { paused: !desktop, reducedMotion });

  return (
    <div ref={scene} aria-hidden="true">
      <svg
        className="voice-orb-svg"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        focusable="false"
      >
        <defs>
          <path id={`${uid}-wave-front`} ref={front} d={restingWaves.front} fill="none" />
          <radialGradient id={`${uid}-air`}>
            <stop stopColor="var(--orb-floor-glow)" stopOpacity=".69" />
            <stop offset=".55" stopColor="var(--orb-refraction-shadow)" stopOpacity=".64" />
            <stop offset="1" stopColor="var(--orb-haze-mid)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-shadow`}>
            <stop stopColor="var(--orb-drop-shadow)" />
            <stop offset="1" stopColor="var(--orb-drop-shadow)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-floor`}>
            <stop stopColor="var(--orb-floor-glow)" stopOpacity=".62" />
            <stop offset="1" stopColor="var(--orb-floor-glow)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-glass`} cx="48%" cy="53%" r="59%">
            <stop stopColor="var(--orb-floor-glow)" stopOpacity=".8" />
            <stop offset=".47" stopColor="var(--voice-orb-glass-tint)" />
            <stop offset=".78" stopColor="var(--orb-glass-mid)" />
            <stop offset=".96" stopColor="var(--orb-rim-warm)" stopOpacity=".65" />
            <stop offset="1" stopColor="var(--orb-rim-bright)" />
          </radialGradient>
          <radialGradient id={`${uid}-upper`} cx="25%" cy="18%" r="75%" gradientTransform="rotate(-35 .25 .18) translate(0 .08) scale(1 .55)">
            <stop stopColor="var(--orb-specular)" stopOpacity=".89" />
            <stop offset=".38" stopColor="var(--orb-glass-top)" />
            <stop offset="1" stopColor="var(--orb-glass-top)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-lower`} cx="77%" cy="85%" r="51%" gradientTransform="rotate(-33 .77 .85) translate(0 .43) scale(1 .52)">
            <stop stopColor="var(--orb-specular)" stopOpacity=".96" />
            <stop offset=".43" stopColor="var(--orb-rim-warm)" stopOpacity=".72" />
            <stop offset="1" stopColor="var(--orb-rim-warm)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}-rim`} x2="80%" y2="100%">
            <stop stopColor="var(--orb-rim-bright)" />
            <stop offset=".56" stopColor="var(--orb-rim-warm)" stopOpacity=".18" />
            <stop offset="1" stopColor="var(--orb-rim-bright)" />
          </linearGradient>
          <radialGradient id={`${uid}-point`}>
            <stop stopColor="var(--orb-halo-bloom-core)" />
            <stop offset=".36" stopColor="var(--orb-halo-bloom-mid)" />
            <stop offset="1" stopColor="var(--orb-halo-bloom-mid)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}-wave`}>
            <stop stopColor="var(--voice-orb-wave-edge)" />
            <stop offset=".45" stopColor="var(--orb-ribbon-core)" />
            <stop offset=".74" stopColor="var(--orb-ribbon-gold-mid)" />
            <stop offset="1" stopColor="var(--voice-orb-wave-edge)" />
          </linearGradient>
        </defs>

        <ellipse cx={CENTER_X} cy={CENTER_Y + 14} rx="530" ry="296" fill={paint('air')} />
        <ellipse cx={CENTER_X} cy={CENTER_Y + 263} rx="195" ry="30" fill={paint('floor')} />
        <ellipse cx={CENTER_X} cy={CENTER_Y + 265} rx="84" ry="13" fill={paint('shadow')} />

        <path ref={envelope} d={restingWaves.envelope} fill="var(--orb-ribbon-sheet)" className="voice-orb-envelope" />
        <path ref={edge} d={restingWaves.edge} fill="none" stroke="var(--orb-ribbon-comp)" strokeWidth="1.1" opacity=".55" />
        <path ref={back} d={restingWaves.back} fill="none" stroke="var(--orb-ribbon-gold-end)" strokeWidth="1.4" opacity=".84" />

        <g ref={orbit} transform={`translate(${CENTER_X} ${CENTER_Y})`}>
          <g fill="none" stroke="var(--orb-halo-ring-color)" className="voice-orb-rings">
            <circle r="198" strokeWidth="1.1" />
            <circle r={OUTER_RING} strokeWidth="1.2" />
          </g>
          <g ref={orb}>
            <circle r={RADIUS} fill={paint('glass')} />
            <circle r={RADIUS} fill={paint('upper')} />
            <circle r={RADIUS} fill={paint('lower')} />
            <circle r={RADIUS} fill="none" stroke={paint('rim')} strokeWidth="2" />
            <g ref={light} opacity="1" transform="scale(1.15)">
              <circle r="36" fill={paint('point')} />
              <circle r="8.6" fill="var(--orb-halo-core)" />
            </g>
          </g>
          <OrbitalArc groupRef={firstArc} start={-140} end={-109} highlightId={`${uid}-point`} />
          <OrbitalArc groupRef={secondArc} start={73} end={28} highlightId={`${uid}-point`} />
        </g>

        <use href={`#${uid}-wave-front`} stroke="var(--orb-floor-glow)" strokeWidth="6" opacity=".28" />
        <use href={`#${uid}-wave-front`} stroke={paint('wave')} strokeWidth="2" />
      </svg>
    </div>
  );
}
