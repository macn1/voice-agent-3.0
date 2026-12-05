import "./hero-art.css";
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { useMediaQuery, useReducedMotion } from "../components/motion";
import { heroMotion } from "./heroMotion";
import { useTier } from "./quality";
import { createWaveGL } from "./waveGL";
import { darkSceneColors, heroColors, rgb } from "./sceneTokens";
const CX = 0.5;
const CY = 0.459;
const RADIUS = 0.113;
const BARS = 13;
const HeroModelScene = lazy(() => import("./HeroModelScene"));
function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}
const WAVES = [
  { wavelength: 5.8, amp: 0.36, speed: 0.22, phase: 0, width: 1, core: "255,252,244", halo: "255,190,120" },
  { wavelength: 4.6, amp: 0.24, speed: -0.17, phase: 1.9, width: 0.75, core: "255,244,226", halo: "240,170,104" },
  { wavelength: 7.4, amp: 0.2, speed: 0.13, phase: 3.6, width: 0.55, core: "255,255,255", halo: "255,222,180" }
];
const SPARKS = Array.from({ length: 16 }, (_, i) => ({
  // deterministic scatter along and around the wave band
  x: -0.46 + i * 0.6180339 % 1 * 0.92,
  y: (i * 0.7548776 % 1 - 0.5) * 0.55,
  size: 0.07 + i * 0.3819 % 1 * 0.1,
  speed: 0.5 + i * 0.137 % 1 * 1.2,
  phase: i * 1.7
}));
function makeGlow(rgb, size = 96) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, `rgba(${rgb},1)`);
  grad.addColorStop(0.35, `rgba(${rgb},0.45)`);
  grad.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}
/* height of one voice bar; shared by the GPU and 2D renderers */
function barHeight(i, t, voice, intro, r) {
  const u = i / (BARS - 1) - 0.5;
  const env = Math.exp(-(u * u) / 0.055);
  const wob = 0.7 + 0.3 * Math.sin(t * 2.1 + i * 0.9) * Math.sin(t * 1.3 - i * 0.5 + voice * 4);
  return (0.05 + env * wob * 0.92 * (0.75 + voice * 1.1) * intro) * r;
}
/* position, size and brightness of one drifting spark */
function sparkAt(i, t, cx, cy, r, w) {
  const s = SPARKS[i];
  return [
    cx + (s.x + Math.sin(t * 0.15 + s.phase) * 0.02) * w,
    cy + s.y * r * 2.2 + Math.sin(t * 0.3 + s.phase) * r * 0.1,
    s.size * r * 1.6,
    0.5 + 0.5 * Math.sin(t * s.speed + s.phase)
  ];
}
/**
 * Hero glass art with animated wave lines and voice bars.
 * colors: partial heroColors. assetBase: folder holding the images. use3d: render the live GLB scene.
 * className: positioning classes for the art box (defaults reproduce the website's placement).
 */
function HeroArt({ colors: override, variant = "light", fallbackSrc, noImage = false, assetBase = "/hero", use3d = false, modelUrl, className, priority = true, alt = "" }) {
  const dark = variant === "dark";
  // dark palette is read from the live tokens, so it is rebuilt when the variant flips
  const dk = useMemo(() => dark ? darkSceneColors() : null, [dark]);
  const colorKey = JSON.stringify(override ?? (dk ? dk.hero : null));
  const colors = useMemo(() => ({ ...heroColors, ...JSON.parse(colorKey) }), [colorKey]);
  const modelColors = dk?.model;
  const canvas = useRef(null);
  const wrap = useRef(null);
  const tier = useTier();
  const tierRef = useRef(tier);
  const [mount3d, setMount3d] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);
  const lite = useMediaQuery("(max-width: 1023px)");
  const reducedMotion = useReducedMotion();
  // same query as the hover orbit, so phones and tablets never download these layers
  useEffect(() => {
    tierRef.current = tier;
  }, [tier]);
  // Drives the shared motion state the website's useHeroIntro owned: the wave/bar intro
  // (0 -> 1) and the pointer parallax the sphere damps toward.
  useEffect(() => {
    if (reducedMotion) {
      heroMotion.wave = 1;
      return;
    }
    let raf = 0;
    const start = performance.now() + 500;
    const DUR = 1600;
    const tick = (now) => {
      const k = Math.min(1, Math.max(0, (now - start) / DUR));
      heroMotion.wave = 1 - (1 - k) * (1 - k);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    let onMove = null;
    if (window.matchMedia("(pointer: fine)").matches) {
      onMove = (e) => {
        heroMotion.px = e.clientX / window.innerWidth * 2 - 1;
        heroMotion.py = e.clientY / window.innerHeight * 2 - 1;
      };
      window.addEventListener("pointermove", onMove, { passive: true });
    }
    return () => {
      cancelAnimationFrame(raf);
      if (onMove) window.removeEventListener("pointermove", onMove);
      heroMotion.wave = 0;
      heroMotion.px = 0;
      heroMotion.py = 0;
    };
  }, [reducedMotion]);
  const want3d = use3d;
  useEffect(() => {
    if (!want3d || tier === "low" || !hasWebGL()) return;
    const w = window;
    if (w.requestIdleCallback) {
      const id2 = w.requestIdleCallback(() => setMount3d(true), { timeout: 1200 });
      return () => w.cancelIdleCallback?.(id2);
    }
    const id = setTimeout(() => setMount3d(true), 300);
    return () => clearTimeout(id);
  }, [tier, want3d]);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let onScreen = true;
    const sync = () => setActive(onScreen && !document.hidden);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const waves = WAVES.map((wv, i) => ({ ...wv, core: rgb(colors.waves[i].core), halo: rgb(colors.waves[i].halo) }));
    const tint = { glow: rgb(colors.glow), glowSoft: rgb(colors.glowSoft), bar: rgb(colors.bar) };
    const gl = createWaveGL(cv, { waves, bars: BARS, sparks: SPARKS.length, colors: tint });
    const ctx = gl ? null : cv.getContext("2d");
    if (!gl && !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const glowCool = ctx && makeGlow(tint.glow);
    const glowWhite = ctx && makeGlow(tint.glowSoft);
    let w = 0;
    let h = 0;
    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    let voice = 0;
    let hush = 0;
    const drawGL = (t) => {
      const tr = tierRef.current;
      const r = RADIUS * w;
      const cx = CX * w;
      const cy = CY * h;
      const intro = heroMotion.wave;
      const lines = 1 - hush;
      const count = tr === "high" ? SPARKS.length : tr === "medium" ? 8 : 0;
      gl.draw({
        t,
        w,
        h,
        dpr,
        r,
        cx,
        cy,
        intro,
        lines,
        energy: 1 + voice * 0.9,
        reach: w * 0.5 * (0.15 + 0.85 * intro),
        mid: tr === "low" ? 0 : 1,
        pulse: 0.85 + 0.15 * Math.sin(t * 1.4) + voice * 0.4,
        bars: Float32Array.from({ length: BARS }, (_, i) => barHeight(i, t, voice, intro, r)),
        sparks: Array.from({ length: count }, (_, i) => {
          const [x, y, size, twinkle] = sparkAt(i, t, cx, cy, r, w);
          return [x, y, size, twinkle * 0.9 * intro * lines];
        })
      });
    };
    const draw2d = (t) => {
      const tr = tierRef.current;
      ctx.clearRect(0, 0, w, h);
      const r = RADIUS * w;
      const cx = CX * w;
      const cy = CY * h;
      const intro = heroMotion.wave;
      const energy = 1 + voice * 0.9;
      const reach = w * 0.5 * (0.15 + 0.85 * intro);
      const steps = tr === "high" ? 80 : 48;
      // horizontal lines and sparks fade out while the industries are open; the vertical bars stay
      const lines = 1 - hush;
      for (const wv of waves) {
        if (lines < 0.01) break;
        ctx.globalAlpha = lines;
        const pts = [];
        for (let i = 0; i <= steps; i++) {
          const x = cx - reach + i / steps * reach * 2;
          const u = (x - (cx - w * 0.5)) / w;
          const taper = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u))), 1.3);
          const k = 2 * Math.PI / (wv.wavelength * r);
          pts.push([x, cy - Math.cos((x - cx) * k + wv.phase + t * wv.speed * 2) * wv.amp * r * taper * energy * intro]);
        }
        const fade = (rgb, a) => {
          const g = ctx.createLinearGradient(cx - reach, 0, cx + reach, 0);
          g.addColorStop(0, `rgba(${rgb},0)`);
          g.addColorStop(0.2, `rgba(${rgb},${a})`);
          g.addColorStop(0.8, `rgba(${rgb},${a})`);
          g.addColorStop(1, `rgba(${rgb},0)`);
          return g;
        };
        const path = () => {
          ctx.beginPath();
          pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
        };
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = fade(wv.halo, 0.22);
        ctx.lineWidth = r * 0.16 * wv.width;
        path();
        ctx.stroke();
        if (tr !== "low") {
          ctx.strokeStyle = fade(wv.halo, 0.4);
          ctx.lineWidth = r * 0.05 * wv.width;
          path();
          ctx.stroke();
        }
        ctx.globalCompositeOperation = "source-over";
        ctx.strokeStyle = fade(wv.core, 0.98);
        ctx.lineWidth = Math.max(1.2, r * 0.016 * wv.width);
        path();
        ctx.stroke();
      }
      ctx.globalCompositeOperation = "lighter";
      const pulse = 0.85 + 0.15 * Math.sin(t * 1.4) + voice * 0.4;
      ctx.globalAlpha = 0.28 * pulse * intro;
      ctx.drawImage(glowCool, cx - r * 1.5, cy - r * 1.5, r * 3, r * 3);
      ctx.globalAlpha = 0.14 * pulse * intro;
      ctx.drawImage(glowWhite, cx - r * 0.95, cy - r * 0.8, r * 1.9, r * 1.6);
      const barW = r * 0.03;
      const bars = [];
      for (let i = 0; i < BARS; i++) {
        const u = i / (BARS - 1) - 0.5;
        const bh = barHeight(i, t, voice, intro, r);
        bars.push({ x: cx + u * 1.35 * r - barW / 2, y: cy - bh / 2, bh });
      }
      ctx.globalAlpha = 0.4;
      for (const b of bars) {
        const gw = barW * 6.5;
        const gh = b.bh + barW * 6;
        ctx.drawImage(glowCool, b.x + barW / 2 - gw / 2, cy - gh / 2, gw, gh);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = colors.bar;
      for (const b of bars) {
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, barW, Math.max(b.bh, barW), barW / 2);
        ctx.fill();
      }
      if (tr !== "low") {
        ctx.globalCompositeOperation = "lighter";
        const n = tr === "high" ? SPARKS.length : 8;
        for (let i = 0; i < n; i++) {
          const [px, py, sz, tw] = sparkAt(i, t, cx, cy, r, w);
          ctx.globalAlpha = tw * 0.9 * intro * lines;
          ctx.drawImage(glowWhite, px - sz, py - sz, sz * 2, sz * 2);
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };
    const draw = gl ? drawGL : draw2d;
    const ro = new ResizeObserver(() => {
      resize();
      draw(reduced ? 0 : performance.now() / 1e3);
    });
    ro.observe(cv);
    if (reduced) {
      heroMotion.wave = 1;
      resize();
      draw(0);
      // no animation loop here, so redraw the still frame when the hover state changes
      const redraw = () => {
        hush = heroMotion.hush;
        draw(0);
      };
      window.addEventListener("hero:hush", redraw);
      return () => {
        ro.disconnect();
        gl?.dispose();
        window.removeEventListener("hero:hush", redraw);
      };
    }
    let raf = 0;
    let running = false;
    let last = 0;
    let lastDraw = 0;
    const loop = (now) => {
      if (!running) return;
      raf = requestAnimationFrame(loop);
      const minGap = gl || tierRef.current === "high" ? 0 : tierRef.current === "medium" ? 1e3 / 40 : 1e3 / 30;
      if (now - lastDraw < minGap) return;
      const dt = Math.min((now - last) / 1e3 || 0.016, 0.05);
      last = now;
      lastDraw = now;
      voice += (heroMotion.voice - voice) * Math.min(1, dt * 8);
      hush += (heroMotion.hush - hush) * Math.min(1, dt * 9);
      draw(now / 1e3);
    };
    const start = () => {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    let onScreen = true;
    const sync = () => onScreen && !document.hidden ? start() : stop();
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      sync();
    });
    io.observe(cv);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      gl?.dispose();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [colors]);
  const show3d = want3d && mount3d && tier !== "low";
  const live = show3d && ready;
  return (
    <div ref={wrap} className={`hero-art-box ${dark ? "is-dark" : ""} ${className ?? ""}`} data-live={active ? "true" : "false"}>
      <div className="hero-art-float">
        {!noImage && <img
          src={fallbackSrc ?? `${assetBase}/hero-art-v6.jpg`}
          alt={alt}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          draggable={false}
          className={`hero-art-img ${live ? "is-hidden" : ""}`}
        />}
        {show3d && (
          <div className={`hero-art-3d ${ready ? "is-ready" : ""}`}>
            <Suspense fallback={null}>
              <HeroModelScene colors={modelColors} tier={tier} lite={lite} animate={!reducedMotion} active={active} modelUrl={modelUrl} onReady={() => setReady(true)} />
            </Suspense>
          </div>
        )}
        <div aria-hidden="true" className="hero-art-bloom" />
        <div aria-hidden="true" className="hero-art-streak" />
        {/* The effects canvas is decorative and skipped entirely on the low tier. */}
        {tier !== "low" && <canvas key={colorKey} ref={canvas} aria-hidden="true" className="hero-art-canvas" />}
      </div>
    </div>
  );
}
export { HeroArt };

