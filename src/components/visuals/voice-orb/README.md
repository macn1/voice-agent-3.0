# Voice orb

Login uses `VoiceOrbLazy` to load the decorative SVG scene. The placeholder
occupies the same space while the chunk loads. `VoiceOrbScene.jsx` paints the
optical sphere, orbital arcs, and horizontal acoustic waves in a normalized
1158 × 590 coordinate system. Each theme supplies its paint through the
existing login and orb values in `src/design/theme.css`, with local optical
mixes in `voice-orb.css`.

The visibility-aware animation hook updates SVG attributes directly. It
suspends offscreen or hidden-tab work and paints a static frame for reduced
motion. Pointer parallax is limited to desktop fine pointers.
