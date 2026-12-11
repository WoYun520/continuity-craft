# Continuity Craft — Open-Source UI Studies (MIT)

Live Exhibition: https://woyun520.github.io/continuity-craft/

This directory open-sources our standalone DOM, CSS 3D, and spring-physics UI studies under the MIT License so developers and designers can inspect, run, and adapt them directly.

## Included Packages

1. [`elevate-3d-inspector/`](./elevate-3d-inspector/) — **ELEVATE 真实界面 3D 层析透视器**
   - Live clickable 5-plane real-DOM 3D elevation inspector (`Z0 0 dp` → `Z4 56 dp`).
   - Pure JavaScript RK4 spring physics for click Z-recoil, hover lateral slide-out, and dynamic elevation shadows.
   - Architectural X-Ray blueprint wireframe overlay & real-time Z-spacing / shadow / `backdrop-filter` blur controls.
   - Run locally:
     ```bash
     cd open-source/elevate-3d-inspector
     npm install && npm run dev
     ```

2. [`micro-interactions/`](./micro-interactions/) — **DOM & Spring Continuity Micro-Interactions**
   - Pure JavaScript + CSS micro-interaction study modules covering spatial navigation, tactile spring controls, command palettes, AI structured-output cards, and physical receipt tear interactions.
   - Includes standalone zero-dependency `math.js` (cubic-bezier & pointer helpers) and `physics-core.js` (RK4 2nd-order spring & rubber-band resistance).

## Licensing Scope

- Everything inside `open-source/` is licensed under the [MIT License](./LICENSE).
- Compiled WebGL2 optical engines, custom shaders, and WebAssembly flagship showcase builds served on the main exhibition site remain proprietary.
