# Design migration report

Source: `design-handoff/` (Aurlynn website, commit `1b4ea15`). Target: this app (`frontend/`).
Plan and decisions: [design-migration-plan.md](design-migration-plan.md).

## 1. What was done

| Phase | Result |
|---|---|
| 1 Audit | Plan written. Baseline: build passes, lint had 1 error (conditional `useRef` in `charts.jsx`), one 1.09 MB JS chunk (309 KB gzip). |
| 2 Foundations | `src/design/tokens.css` (handoff file, unmodified), `theme.js` (token mirror for canvas/3D), `theme.css` (maps the app's existing variable names onto tokens; derived dark theme), `base.css` (focus ring, selection, scrollbars, skip link, reduced motion), `fonts.css` + self-hosted Sora / Inter / JetBrains Mono in `public/fonts` with preloads for the two latin files, `ThemeProvider` (keeps `theme-color` in step). Google Fonts request (9 families) removed. `framer-motion@14.9.0`, `lucide-react@1.66.0` installed at pinned versions. |
| 3 Core components | Hard-coded colours swept to tokens (about 100 literals in CSS and JSX; only four `#000` mask stops and a customer-branding colour-picker default remain). `src/design/components.css` restyles buttons, inputs/selects/textareas, cards, badges, chips/tabs, sidebar nav, tables, toggle, dialogs, toasts, skeletons, empty states, plus `[data-tip]` tooltips. Chart palette is now brand-led (copper, mint-teal, ink, amber). |
| 4 Motion | `src/components/motion/`: `MotionRoot` (LazyMotion, reduced motion), `Reveal`, `Stagger`/`StaggerItem`, fixed `TextReveal`, `PageTransition`, `SwapPanel`, `Collapse`, `Typed`, `Words`, `Counter`, `Waveform`, `useStepper`, `useInViewFlags`, `useMediaQuery`. Applied to route changes, login, dashboard KPIs (stagger + counters), empty states. |
| 5 Hero and 3D | `src/visuals/`: `HeroArt` (image + WebGL waves, 2D fallback) and the R3F glass-sphere scene, both lazy chunks. Used on login (light theme, with 3D on the high tier), the dashboard header, the "No agents yet" empty state. Boot screen uses the CSS waveform. |
| 6 Assets | Favicon / icons (192, 512, apple-touch), `favicon.ico`, `og.png`, `site.webmanifest`, description + Open Graph + Twitter meta, `VITE_SITE_URL` hook for absolute OG URLs. Old `favicon.png` and unneeded `public/draco` removed. |
| 7 QA | This report. Two defects found and fixed during QA (section 3). |

## 2. Decisions that differ from the handoff

| # | Decision | Why |
|---|---|---|
| 1 | Dark theme kept; its palette is **derived** (the handoff is light-only) | The app already shipped dark mode with saved user preferences. |
| 2 | No Tailwind; plain CSS variables | The app has none and 6k lines of bespoke CSS. Tailwind's reset would break it. |
| 3 | Vite 6 kept (handoff pins Vite 8) | Nothing in the design layer needs it. |
| 4 | Fixed control sizes (30 / 36–40 / 50 px), 1–2 px hover lifts, 250 ms page transitions | Dense product screens; `--u` is a marketing device. |
| 5 | `--muted` is `#5b5652`; `--faint` is `#77736f` blended 14% toward ink; mono labels floor at 11 px | Handoff greys fail WCAG AA for small text (2.5:1 and 4.25:1). |
| 6 | Accent buttons use ink text on copper | White on copper is 3.56:1. Ink on copper is 5.55:1. |
| 7 | Copper is the one accent; amber is used only for series, art and the 3D scene | Open question 2. |
| 8 | No blue: informational state is neutral ink on ivory | The brand has none. |
| 9 | Dialog, tooltip, toast, switch, table styles derived from tokens | The handoff has no designs for them (open question 9). |
| 10 | Brand PNGs kept (themed light/dark) rather than replaced | They are the same logo as the handoff's single-theme PNGs; replacing would break the dark logo. |
| 11 | Framer Motion only; GSAP and Lenis not installed | No product screen needs them. Avoids the GSAP licence question. |
| 12 | Login keeps the existing marble-arch art in dark theme; dashboard and empty-state art hidden in dark | The handoff art is bright and has no dark version. |
| 13 | `Field` now links its label, hint and error to the control (`htmlFor`, `aria-describedby`, `aria-invalid`) | Axe found unlabeled controls app-wide. Behaviour is otherwise unchanged. |

## 3. QA results

**Verified**
- `npm run lint`: 0 errors (6 old warnings about unused `eslint-disable` comments, untouched). `npm run build`: passes.
- **Accessibility, automated:** axe-core (WCAG 2.0/2.1 A + AA) on a page rendering the shared components, light and dark: **0 violations** after fixes. Lighthouse accessibility on `/login`: **100**.
- **Contrast** (computed from tokens): body text 17.1:1; lead 6.55:1; error 5.7:1; success 5.3:1; ink on copper 5.55:1; dark theme text 16.3:1, secondary 6.2:1, copper 5.3:1. Copper focus ring on ivory is 3.22:1 (passes the 3:1 non-text rule).
- **Reduced motion:** with `prefers-reduced-motion`, login content is fully visible and no canvas mounts.
- **Visual parity** vs `screenshots/` (home hero, contact page): type (Sora / Inter / mono eyebrows), ivory ground, pill ink buttons, 12–16 px radii, glass cards, copper focus and warm shadows match. The login hero art matches the website's glass sphere.

**Defects found and fixed in QA**
1. Phase 3 regression: the `background:` shorthand on inputs wiped the select's arrow (tiled in dark, missing in light). Now `background-color`.
2. Dark-theme skeletons were nearly invisible; shimmer now uses the border tokens.
3. Smaller: copper badge text was 4.43:1 (darker `--accent-ink`); `--faint` 4.25:1 (darkened); chart SVGs had no accessible name (`label` prop added, default "Chart").

**Performance** (Lighthouse, mobile emulation, `/login`, production build)
- Performance **69**, Best practices 96, SEO 91, CLS 0. FCP 3.0 s, LCP 3.8 s, TBT 550 ms.
- Main JS 352 KB gzip (baseline 309 KB; +43 KB: Framer Motion, motion and design code). CSS 25 KB gzip (baseline 20 KB).
- Lazy chunks: `HeroArt` 6 KB gzip, 3D scene 297 KB gzip. Neither loads on phones, reduced motion, or the low device tier.
- The score is held back by the single 1.2 MB app chunk (Lighthouse estimates 238 KB unused on login). That predates this migration.

## 4. Not verified / remaining gaps

- **Logged-in screens were never seen in the real app** (the backend is remote and needs credentials). Components were checked on a stand-in page and login was checked live. Shell, dashboard, admin and customer pages still need a human pass in light and dark, including the dashboard stagger and counters.
- **3D frame rate was not measured.** Headless Chrome uses a software renderer. The scene was confirmed to mount; its frame rate and the automatic tier downgrade need a check on real GPUs and phones. The live 3D hero was also never compared with the website build.
- **Mobile and tablet layouts** of real pages were not checked (my stand-in page's narrow view overflowed because of its own fixed widths, so it proved nothing).
- **Keyboard navigation** was reviewed through axe and focus-ring CSS only, not by tabbing through real flows. Tab lists (`SegmentTabs`) still lack arrow-key support; the mobile menu has no focus trap; the skip-link style exists but no skip link is in the shell markup.
- **Baseline Lighthouse** for the pre-migration app was not captured, so the 69 is not a before/after comparison.
- `HeroModelScene` and `CallScene3D` (the latter not integrated) have no tests.

## 5. Follow-up tasks

1. Route-level code splitting (`React.lazy` per route group). Biggest single performance win; expect a large drop in main-bundle size.
2. Manual QA pass on every authenticated page, both themes, 390 / 768 / 1440.
3. Add the skip link and `<main id>` target, arrow keys on tab lists, a focus trap in the mobile menu.
4. Replace per-chart default labels ("Chart") with descriptive ones.
5. Sweep the remaining `rgba(...)` literals (shadows, overlays) into tokens.
6. Decide the open handoff questions: official SVG logo and wordmark; the GSAP licence if GSAP is ever added; rights to the hero image and GLB model; whether dark theme brand values are approved.
7. Remove now-unreferenced `public/logo.svg`, `logo-dark.jpeg`, `light-theme.png` once the brand PNGs are confirmed final.
8. Set `VITE_SITE_URL` in production so social previews get an absolute image URL.
9. Optionally add a sliding-pill tab indicator and `CallScene3D` for onboarding if a screen needs them.
