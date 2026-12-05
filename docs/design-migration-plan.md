# Design migration plan (Phase 1: audit)

Source of truth: `D:\voice-agent-3\design-handoff\design-handoff` (Aurlynn website handoff, commit `1b4ea15`).
Target: `D:\voice-agent-3\frontend` (the product app). Docs live in `frontend/docs/` because `frontend/` is the git repository.

Handoff completeness check: every file linked from its README exists (tokens, typography, components, animations, 3d-and-widgets, assets, reference-app, screenshots). Nothing is missing, so work continues phase by phase. The README's open questions are resolved below with explicit defaults. Please veto any you disagree with.

## 1. Current stack

| Area | Today |
|---|---|
| Framework | React 19.3.0, **JavaScript/JSX** (no TypeScript), Vite 6.4.4, `@vitejs/plugin-react` 4.7.0 |
| Routing / state | react-router-dom 7, Redux Toolkit + RTK Query |
| Styling | **Hand-written plain CSS**: `global.css` (3,290 lines), `modules.css` (2,575), `typography.css` (404). No Tailwind, no CSS-in-JS, no component library |
| Components | Custom. Shared primitives in `src/components/ui.jsx` (Button, Badge, StatusBadge, Tabs, SegmentTabs, Field, Input, Toggle, Modal, ConfirmDialog, Toast, Skeleton, Pager, EmptyState, ErrorState, PageHeader), plus `forms.jsx`, `charts.jsx`, `Shell.jsx`, `Logo.jsx`, `WorldMap.jsx`, `PixelHero.jsx`, `NotificationsBell.jsx` |
| Theming | **Light and dark** via `<html data-theme>` (`src/lib/theme.js`, pre-paint script in `index.html`, `localStorage aurlynn.theme`) |
| Animation | CSS only (about 25 `@keyframes`). No framer-motion, GSAP or Lenis. 25 `prefers-reduced-motion` blocks |
| Icons | lucide-react 0.460 (56 import sites) |
| Fonts | Google Fonts request for **9 families** (Rajdhani, Asimovian, Teko, Outfit, Syne, Inter, Playfair Display, Space Grotesk, DM Sans). Tokens in `typography.css` (`--font-family-*`, `--font-size-*`) |
| Bundle | One JS chunk: **1,087 KB (309 KB gzip)**, CSS 101 KB (20 KB gzip). No route splitting |
| Baseline health | Build passes. Lint: **1 error** (`charts.jsx:457` conditional `useRef`) + 6 warnings, all pre-existing |

Existing token system is already centralised in CSS variables (`--bg`, `--surface`, `--text`, `--accent`, `--radius*`, `--shadow-*`, `--font-*`). That makes the migration a **token remap plus component restyle**, not a rewrite.

## 2. What gets replaced

**Colours** (`global.css :root` and `[data-theme=dark]`)
- Neutrals `#f6f5f3 / #fafaf9 / #ecebe8 / #141414` → ivory `#f6f3ef`, secondary `#efeae4`, border `#e7e0d8`, ink `#111111`.
- Accent `#f26a21` (bright orange) and its soft/border/glow variants → copper `#b77a48`, `#e7c6a4`.
- Semantic green/amber/red/blue (`#17855f`, `#a5620b`, `#c2352b`, `#2f5bd3`) → handoff success (mint `#7CF0C6` bg / ink `#0B7A57`), warning `#C2542D`, error `#b3402a`. Blue has no handoff equivalent (see decisions).
- About 40 distinct stray hex literals in CSS (`#fff`, `#000`, `#8b5cf6`, `#2a78d6`, `#64748b`, …) and 19 hex strings in JSX (charts, maps) → tokens.

**Fonts**: Outfit + Inter (Google) + system mono → Sora (display), Inter Variable (body/UI), JetBrains Mono (labels/IDs/numerals), self-hosted via Fontsource. The 9-family Google request and the stray `Asimovian` / `Brand Sans` rules go.

**Components to restyle through the existing CSS/ui.jsx layer** (no prop or behaviour changes): Button (variants default/primary/ghost/danger…), Badge/StatusBadge, Tabs/SegmentTabs, Field/Input/select/textarea, Toggle, Modal/ConfirmDialog, Toast, Skeleton, Pager, EmptyState/ErrorState, PageHeader, tables, cards/panels, Shell (sidebar, topbar), Logo, NotificationsBell, charts.

## 3. Gaps and conflicts between handoff and our stack

| # | Conflict | Decision |
|---|---|---|
| 1 | **Handoff is light-only; the app already ships dark mode** (59 `data-theme` selectors, user-saved preference) | **Keep dark mode** (removing it breaks existing behaviour). Light = handoff tokens exactly. Dark = *derived* warm-ink palette (new values, listed in the report as a deviation). Needs your confirmation (handoff open question 5). |
| 2 | Handoff recommends Tailwind v4; the app has none and 6k lines of bespoke CSS | **Do not install Tailwind.** Preflight would reset existing styles and the guide says CSS variables are the runtime source of truth. Deliver `tokens.css` + app-level aliases. `tailwind.v4.css` is not used. |
| 3 | Handoff stack is TS (`theme.ts`, `react-ts`); the app is JS | Provide `theme.js` (plain object mirroring tokens, for canvas/3D/charts that cannot read CSS vars). No TS migration. |
| 4 | Handoff pins `vite@8.4.0` / `plugin-react@6.3.0`; app is on Vite 6 | **Keep Vite 6.** Nothing in the design layer needs Vite 8 and a bundler major bump is unrelated risk. Revisit separately. |
| 5 | `lucide-react` 0.460 → 1.66.0 (major) | Pin 1.66.0 as specified; build will surface any renamed icons (brand icons were removed upstream; the app's provider logos are PNGs so little exposure). |
| 6 | Accent: copper `#b77a48` (tokens) vs oranges on the home page (open question 2) | **Copper is the app accent**; amber/orange used only for illustration/3D and waveform highlights. |
| 7 | Viewport-scaled unit `--u` (jump at 768px) | **Fixed sizes** in the app, as the guide recommends: 36px / 13–14px standard control, 50px / 16.8px for large (login/onboarding CTAs). `--u` kept only inside hero widgets that require it. |
| 8 | Secondary text `#77736f` ≈ 4.3:1 and muted `#a09b95` ≈ 2.5:1 fail AA for small text | Use `#5b5652` for body-size secondary text; muted only for decorative/disabled. Mono labels floor at 11px (handoff goes to 9.5px). Documented deviation. |
| 9 | No handoff specs for dialog, tooltip, toast, table, switch, empty/loading states | Derived from tokens per the guide (radius 16, `--border`, panel shadow, overlay `rgba(17,17,17,.4)` + 12px blur). Listed in the report. |
| 10 | GSAP licence and Lenis (smooth scroll) | **Framer Motion + CSS for product screens.** GSAP only if a ported widget requires it (hero widget, call scene). Lenis only on login/onboarding, never in scrollable app panels. Your call on GSAP licence (open question 14). |
| 11 | Logo: only PNGs and a three-loop mark vs "A" mark differ (open question 1) | Use the handoff's `assets/public/brand` PNGs and `aurlynn-a-mark.svg` for favicon/mark; flag for official SVG. Existing `public/brand` kept as fallback until confirmed. |
| 12 | Handoff website bugs (headings never revealing, reduced-motion hiding H1) | Use the **fixed** `animations/react/Reveal.jsx`; never branch initial markup on reduced motion. |
| 13 | Third-party logos are approximations; photo/model licensing unrecorded | Only used for decoration; no third-party logos replace the app's provider PNGs. Flagged. |

## 4. Dependencies to add (exact pins from handoff)

Runtime: `framer-motion@14.9.0`, `@fontsource-variable/sora@5.3.0`, `@fontsource-variable/inter@5.3.0`, `@fontsource-variable/jetbrains-mono@5.3.0`, `lucide-react@1.66.0` (upgrade).
Phase 4/5 only when needed: `gsap@3.15.0`, `lenis@1.3.27`, `three@0.187.0`, `@react-three/fiber@9.8.2`, `@react-three/drei@10.7.9` (3D chunks lazy-loaded; ≈280 KB gzip, never in the entry chunk).
Not added: `tailwindcss`, `@tailwindcss/vite`, `simple-icons`, Vite/plugin-react upgrades.

## 5. Phased plan

1. **Audit**: this document.
2. **Foundations**: deps; `src/design/{tokens.css,theme.js,fonts}`; remap legacy variables (`--bg`, `--accent`, …) to tokens so every page inherits the new look; font preload; base element styles; extend `useTheme`/ThemeProvider (keep light/dark).
3. **Core components**: restyle `ui.jsx`/`forms.jsx`/`Shell`/tables/charts via CSS; add missing specs (tooltip, table, skeleton).
4. **Motion**: `src/components/motion/` (MotionRoot, Reveal, Stagger, TextReveal, PageTransition, Counter, hover utilities), global reduced-motion.
5. **Hero & 3D**: lazy, DPR-clamped, visibility-paused, disposed, with static fallbacks.
6. **Assets**: favicon, logos, manifest, OG/meta tags, `theme-color #F6F3EF`.
7. **QA**: screenshots vs handoff, a11y, perf, `docs/design-migration-report.md`.

Each phase ends with `npm run lint` and `npm run build` (no TS typecheck exists; `theme.ts` is not adopted).

## 6. Risks

- **Large CSS surface (6k lines, ~800 selectors) with hard-coded values.** Mitigation: remap tokens at the root first, then sweep literals per file, verifying by build + visual spot checks.
- **No automated tests in the repo**, so regressions are caught only by build, lint and manual review. I will drive the app in a browser for QA where possible; the backend is a remote cluster, so authenticated screens may need mock data or a login.
- **Dark mode derivation** may drift from brand intent. Needs your sign-off.
- **Bundle growth**: baseline is already 1.09 MB single chunk. framer-motion adds about 35–50 KB gzip; 3D must stay in lazy chunks. Route-level code splitting may be needed to hold budget (will propose, not assume).
- **lucide-react major bump** may rename icons; caught by build.
- **Font swap shifts text metrics** (Sora is wider than Outfit); dense tables and buttons need a pass for truncation and wrapping.
- **Brand/asset ambiguity** (logo SVG, photo and model licences, GSAP terms) is not mine to settle. Items stay flagged in the report.
- **Pre-existing lint error** (`charts.jsx:457`) blocks a clean lint gate. I will fix it as part of Phase 2 since it is a real rules-of-hooks bug and I touch that file in Phase 3, unless you would rather I leave it alone.

## 7. Decisions needing your confirmation

1. Keep dark mode with derived tokens (default) or drop it to match the website?
2. Copper `#b77a48` as the single accent (default)?
3. Skip Tailwind and stay on plain CSS (default)?

I will proceed with the defaults above unless you say otherwise.
