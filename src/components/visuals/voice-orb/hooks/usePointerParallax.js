import { useEffect, useRef } from 'react';
import { INTERACTION, PARALLAX, SCENE_VIEWBOX } from '../config';

/**
 * Tracks pointer/touch coordinates normalized to [-1, 1] and SVG space,
 * sphere hover energy, and click burst impulse inside mutable refs so the
 * rAF loop never triggers React re-renders.
 */
export function usePointerParallax(sceneRef, { interactive = true, reducedMotion = false } = {}) {
  const stateRef = useRef({
    targetX: 0,
    targetY: 0,
    smoothX: 0,
    smoothY: 0,
    svgX: SCENE_VIEWBOX.orbX,
    svgY: SCENE_VIEWBOX.orbY,
    pointerActive: false,
    hasPointerMoved: false,
    orbHovered: false,
    hoverEnergy: 0,
    clickTime: -10,
    burst: 0,
  });

  useEffect(() => {
    const s = stateRef.current;
    if (!interactive || reducedMotion) {
      s.targetX = 0;
      s.targetY = 0;
      s.pointerActive = false;
      s.orbHovered = false;
      return undefined;
    }

    const mapClientToSvg = (el, clientX, clientY) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      const svg = el.querySelector('svg');
      const vb = svg?.viewBox?.baseVal;
      const vbX = vb?.width ? vb.x : 0;
      const vbY = vb?.height ? vb.y : 0;
      const vbW = vb?.width || SCENE_VIEWBOX.width;
      const vbH = vb?.height || SCENE_VIEWBOX.height;
      const fracX = (clientX - rect.left) / rect.width;
      const fracY = (clientY - rect.top) / rect.height;
      return {
        nx: fracX * 2 - 1,
        ny: fracY * 2 - 1,
        svgX: vbX + fracX * vbW,
        svgY: vbY + fracY * vbH,
      };
    };

    const updateFromClient = (clientX, clientY) => {
      const el = sceneRef.current;
      if (!el) return;
      const mapped = mapClientToSvg(el, clientX, clientY);
      if (!mapped) return;

      s.targetX = Math.max(-1.2, Math.min(1.2, mapped.nx));
      s.targetY = Math.max(-1.2, Math.min(1.2, mapped.ny));
      s.svgX = mapped.svgX;
      s.svgY = mapped.svgY;
      s.pointerActive = true;
      s.hasPointerMoved = true;
    };

    const onWindowPointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      updateFromClient(e.clientX, e.clientY);
    };

    const onWindowPointerLeave = () => {
      s.pointerActive = false;
      s.orbHovered = false;
      s.targetX = 0;
      s.targetY = 0;
    };

    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
    document.addEventListener('mouseleave', onWindowPointerLeave);

    return () => {
      window.removeEventListener('pointermove', onWindowPointerMove);
      document.removeEventListener('mouseleave', onWindowPointerLeave);
    };
  }, [sceneRef, interactive, reducedMotion]);

  const handlers = {
    onOrbEnter: () => {
      if (!interactive || reducedMotion) return;
      stateRef.current.orbHovered = true;
    },
    onOrbLeave: () => {
      stateRef.current.orbHovered = false;
    },
    onOrbClick: () => {
      if (!interactive || reducedMotion) return;
      const s = stateRef.current;
      s.clickTime = performance.now() / 1000;
      s.burst = 1;
    },
    onTouchMove: (e) => {
      if (!interactive || reducedMotion || !e.touches?.[0]) return;
      const el = sceneRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const t = e.touches[0];
      const svg = el.querySelector('svg');
      const vb = svg?.viewBox?.baseVal;
      const vbX = vb?.width ? vb.x : 0;
      const vbY = vb?.height ? vb.y : 0;
      const vbW = vb?.width || SCENE_VIEWBOX.width;
      const vbH = vb?.height || SCENE_VIEWBOX.height;
      const fracX = (t.clientX - rect.left) / rect.width;
      const fracY = (t.clientY - rect.top) / rect.height;
      const s = stateRef.current;
      s.targetX = Math.max(-1, Math.min(1, fracX * 2 - 1));
      s.targetY = Math.max(-1, Math.min(1, fracY * 2 - 1));
      s.svgX = vbX + fracX * vbW;
      s.svgY = vbY + fracY * vbH;
      s.pointerActive = true;
      s.hasPointerMoved = true;
    },
    onTouchStart: (e) => {
      if (!interactive || reducedMotion) return;
      const s = stateRef.current;
      if (e.touches?.[0]) {
        const el = sceneRef.current;
        const rect = el?.getBoundingClientRect();
        if (rect?.width && rect?.height) {
          const t = e.touches[0];
          const svg = el.querySelector('svg');
          const vb = svg?.viewBox?.baseVal;
          const vbX = vb?.width ? vb.x : 0;
          const vbY = vb?.height ? vb.y : 0;
          const vbW = vb?.width || SCENE_VIEWBOX.width;
          const vbH = vb?.height || SCENE_VIEWBOX.height;
          s.svgX = vbX + ((t.clientX - rect.left) / rect.width) * vbW;
          s.svgY = vbY + ((t.clientY - rect.top) / rect.height) * vbH;
        }
      }
      s.clickTime = performance.now() / 1000;
      s.burst = 0.85;
    },
  };

  /** Advances smoothed parallax + hover energy + burst decay for the current frame. */
  const stepPointer = (t, dt) => {
    const s = stateRef.current;
    let aimX = s.targetX;
    let aimY = s.targetY;
    if (!s.pointerActive && !reducedMotion) {
      aimX = Math.sin(t * INTERACTION.autoDriftSpeedX) * 0.2;
      aimY = Math.cos(t * INTERACTION.autoDriftSpeedY) * 0.14;
    }

    const k = 1 - Math.pow(1 - PARALLAX.lerpFactor, dt * 60);
    s.smoothX += (aimX - s.smoothX) * k;
    s.smoothY += (aimY - s.smoothY) * k;

    const hoverTarget = s.orbHovered ? 1 : 0;
    s.hoverEnergy += (hoverTarget - s.hoverEnergy) * Math.min(1, dt * 5.2);
    s.burst = Math.max(0, s.burst - dt * 2.1);

    return s;
  };

  return { stateRef, handlers, stepPointer };
}
