# Continuity● — UI Motion & Continuity Engineering Guidelines

When editing or creating UI state transitions in any codebase (Web, React, Vue, Svelte, Electron, Tauri, iOS SwiftUI, Android Compose, Flutter):

1. **Edit in place**: Never rewrite working layouts or install heavy animation libraries just to add transitions.
2. **GPU-only motion**: Animate `transform` and `opacity` (plus WebGL2 shaders where optical glass is requested). Avoid animating `top`, `left`, `width`, `height`, or `margin` directly during frame loops unless measured via FLIP.
3. **Anti-ghosting opacity windows**: Fade outgoing content within the first `25%–35%` of motion; fade incoming content only past `45%–55%`. Scale unchanging single-line headings directly without duplicating nodes.
4. **Desktop speed calibration**: Keep desktop durations at roughly `2/3` of mobile durations (`~280–360ms` vs `~420–520ms`).
5. **Interruptibility & accessibility**: Every transition must reverse cleanly from its current in-flight state, and degrade to a `~150ms` opacity fade under `prefers-reduced-motion: reduce`.

For the full 50-pattern catalog (Editions 1.0–8.0), load `skills/ui-continuity-craft/SKILL.md` (or `skills/ui-continuity-craft/SKILL.zh-CN.md`).
