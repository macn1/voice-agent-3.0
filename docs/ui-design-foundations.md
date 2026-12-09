# Aurlynn UI design foundations

## Implemented on sign-in

The approved login pairs warm ivory or charcoal panels with clean sans-serif
typography, an italic serif accent, and a copper-lit optical glass sphere.
Both themes use the same layout, spacing, and artwork geometry. The realm
determines which account links appear.

- **Surfaces and type.** Use the semantic background, surface, foreground, lead,
  border, and copper values for the current theme. Login derives its adjacent
  panel and control surfaces from those values. Plus Jakarta Sans is used for
  the two headings, Inter for body text and controls, and a local Georgia
  italic stack for the welcome accent. Use the 4px/8px spacing rhythm for
  alignment and simplify spacing as the viewport narrows.
- **Controls.** Keep field labels adjacent to their inputs. Use a separate
  copper focus indicator, semantic error color, and a warm, high-contrast
  primary action. Use the same control geometry and interaction states in
  both themes.
- **Responsive layout.** The 60.3% / 39.7% desktop split becomes a stacked
  layout below 1024px. The form keeps its own surface and the logo, theme
  toggle, and footer remain available. The decorative scene is hidden in
  the provisional tablet and mobile layout.
- **Decorative motion.** The sphere breathes every 7.5s. Its orbital arcs
  rotate in opposite directions every 26s and 36s. The waves use separate
  7s, 10s, and 12s phases, and the center light pulses every 3.5s. A single
  animation loop pauses offscreen or in a background tab. Parallax is limited
  to fine pointers and 8px. Reduced motion shows a complete static scene
  and skips entrance, theme, and pressed motion.

## Canonical styles and shared motion values

`src/design/tokens.css` defines the CSS `--au-*` values. `theme.css` maps
semantic application aliases and their light and dark values. `fonts.css`
registers self-hosted fonts, `motion.css` provides opt-in motion styles,
and `theme.js` exposes the corresponding token values to JavaScript.

| Use | Value | CSS token |
| --- | --- | --- |
| Fast feedback | 140ms | `--au-motion-duration-feedback` |
| Standard interaction | 180ms | `--au-motion-duration-interaction` |
| Overlay transition | 240ms | `--au-motion-duration-overlay` |
| Page entrance and theme transition | 300ms | `--au-motion-duration-medium` |
| Standard easing | `cubic-bezier(0.2, 0.8, 0.2, 1)` | `--au-motion-easing-standard` |
| Exit easing | `cubic-bezier(0.4, 0, 1, 1)` | `--au-motion-easing-exit` |

This update adds the feedback, interaction, overlay, standard easing, and exit
easing tokens. The 300ms duration already existed. Login uses feedback,
interaction, standard easing, and the shared 300ms duration. Overlay and exit
values are available for future use.

## Proposed guidance for other pages

Use the same semantic surfaces and visual hierarchy for both themes. Keep
operational pages focused on readable content, stable layouts, and clear
interaction states. Apply the shared durations where they improve feedback
or orientation. Reserve continuous ambient movement for dedicated brand
surfaces. Honor reduced motion with static equivalents, retaining focus,
validation, loading, and completion feedback in both themes.
