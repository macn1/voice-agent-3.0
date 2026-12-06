# Voice Orb & Glass Pearl Vector Scene (`src/components/visuals/voice-orb`)

A self-contained, theme-aware, mouse-reactive vector illustration featuring a central glass sphere containing a breathing halo centerpiece, flanking floating glass pearl lenses with inline Lucide icons, a luminous gold double-helix ribbon that flows across the hero and behind the login card, and a glossy reflective floor.

## Structure

- `VoiceOrbScene.jsx` — Composes all layers, drives a single `requestAnimationFrame` loop mutating SVG DOM refs directly (zero per-frame React re-renders).
- `Orb.jsx` — Central clear-glass sphere (champagne-cream glass radial fill, 1.3px champagne-gold rim, elongated white specular highlight, bottom refraction crescent, inner glow, soft ambient drop shadow in light theme, click ripple ring).
- `HaloCore.jsx` — Calm breathing halo centerpiece inside the sphere: soft radial-glow core dot (`~0.05D`) + three `1.1px` concentric champagne-gold rings (`0.16D`, `0.26D`, `0.36D` at light opacities `0.75 / 0.55 / 0.38`) breathing over a staggered `5.5s` ease-in-out sine loop (`+6%` expansion, `±8%` core pulse, `+15%` hover brighten & outward drift, soft click ripple).
- `Lenses.jsx` / `LensIcons.jsx` — 5 floating vertical glass pearl ellipses per side (`3` `<1024px`, `2` `<600px`, outer opacity floor `0.55`) plus 2 tiny faint right-tail lenses on desktop, with `1.2px` champagne directional rims, `1.4px` muted gold icons (hidden `<600px`), `10px` soft drop shadow, gentle `5–8s` float (`6–11px`), `6–9s` perspective scale oscillation, and cursor lean-away.
- `Ribbons.jsx` — Champagne-gold double-helix ribbon (`-2.3D` left to `+4.6D` right on desktop; symmetric `<1024px`) with `userSpaceOnUse` 14px glow sheets (`32–38px`), `8px` mid bands, `#C99A4E → #B8863A` cores (`1.55–1.7px`, `normal` blend + 0.6px white highlight in light; `screen` blend in dark), and an `~8s` left-to-right light shimmer.
- `Reflection.jsx` — Glossy floor line (`0.56D` below sphere center), mirrored blurred reflection fading over `0.5D`, 7 vertical floor light streaks (hidden `<600px`), `4.5s` (`±8%`) contact glow pulse, and faint horizon/shadow lines.
- `BackgroundHaze.jsx` — Soft radial glow behind the composition.
- `hooks/usePointerParallax.js` — Smoothed pointer/touch tracking (`lerp 0.09`), pulse phase integration, and hover/click state.
- `hooks/useAnimationLoop.js` — `rAF` loop paused automatically on hidden tab (`visibilitychange`), off-screen (`IntersectionObserver`), `paused`, or reduced motion.
- `hooks/useReducedMotion.js` — Tracks `(prefers-reduced-motion: reduce)`.
- `config.js` — All tunables (`SCENE_VIEWBOX`, `LENS_*`, `LENS_TAIL`, `HELIX_*`, `HALO_CONFIG`, `FLOOR_CONFIG`, `PARALLAX`, `INTERACTION`).
- `VoiceOrbLazy.jsx` / `index.js` — Exports `VoiceOrbLazy` (with `VoiceOrbPlaceholder` fallback) and lazy `VoiceOrbScene`.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'login' \| 'signup' \| 'onboarding' \| 'compact'` | `'login'` | Adjusts scale, intensity, and whether the floor reflection is rendered. |
| `size` | `number \| string` | `undefined` | Optional explicit CSS width (defaults to `100%`). |
| `aspect` | `string` | `'1860 / 460'` | CSS `aspect-ratio` for the scene box. |
| `intensity` | `number` | `1` | Scales motion amplitude and glow energy. |
| `interactive` | `boolean` | `true` | Enables cursor parallax, lens lean, sphere hover boost, click ripple, and mark shimmer. |
| `paused` | `boolean` | `false` | Freezes the `rAF` loop when `true`. |
| `simplified` | `boolean` | auto (`<= 1023px`) | Reduces lenses to 3 per side, drops the extended right tail & companion strands, and skips SVG blur filters. |

## How to Tweak

1. **Geometry, lens layout, helix, mark, floor & motion:** Edit `SCENE_VIEWBOX`, `LENS_*`, `HELIX_*`, `MARK_CONFIG`, `FLOOR_CONFIG`, `PARALLAX`, or `INTERACTION` in `config.js`.
2. **Colors & blend modes (light/dark):** Edit the `--orb-*` tokens in `src/design/theme.css` under `:root` and `:root[data-theme='dark']`.
