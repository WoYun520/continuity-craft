# ELEVATE — 真实界面 3D 层析透视器 (MIT)

A standalone, zero-WebGL real-DOM 3D elevation inspector that explodes an interactive mobile product UI into 5 physical elevation planes (`Z0 0 dp` → `Z4 56 dp`) while keeping every card, stepper, favorite button, and booking CTA live and clickable in 3D space.

## Features

- **5 Live Clickable DOM Planes**: Base Feed (`0 dp`), Card Badges (`8 dp`), Frosted Glass Dock (`20 dp`), Interactive Booking Sheet (`36 dp`), Confirmation Toast (`56 dp`).
- **Pure JS RK4 Spring Physics (`src/spring.js`)**: Tactile Z-axis recoil impulses on every click, lateral hover slide-out (`+132px`), and elevation-coupled drop shadows.
- **Architectural X-Ray Ruler**: Toggle cobalt-blue technical wireframes and dp elevation tags on all 5 planes.
- **Live Optical Sliders**: Adjust Z-spacing, shadow depth gain, and real `backdrop-filter` frosted glass blur in real time.

## Run Locally

```bash
npm install
npm run dev
```
