# Continuity●

**50 live studies in interface continuity — an anti-AI-slop UI motion skill & interactive craft gallery for Claude Code, Cursor, Codex, and Antigravity.**

[English](./README.md) · [简体中文](./README.zh-CN.md)

![Continuity Craft Gallery](./assets/preview-desktop.png)

AI coding agents are great at shipping static screens, and terrible at motion: modals teleport in, tabs snap abruptly, glass is faked with flat `backdrop-filter: blur()`, and state changes flash with double-text ghosting.

**Continuity●** solves UI motion craft in two ways:
1. **A 50-pattern Agent Skill (`skills/ui-continuity-craft/SKILL.md`)** covering Editions **1.0 through 8.0** — framework-agnostic engineering specs in both **English** and **Chinese**.
2. **A 51 KB gzipped, zero-video interactive museum** where every single pattern runs live at **60fps** in native **WebGL2, Canvas 2D, SVG, and GPU-composited CSS**, complete with **13 hands-on interactive playgrounds**, **0.3× Slow-Mo**, and **side-by-side Before (`Default AI`) vs. After (`Continuity●`) Split Compare**.

![Before vs After Split Compare — WebGL2 Liquid Glass](./assets/preview-split-compare.png)

---

## Install the Agent Skill

### One-line CLI (`agentskills.io`)
```bash
npx skills add <your-github-username>/continuity-craft
```

### Manual Setup
- **Google Antigravity**: Copy `skills/ui-continuity-craft/` into `~/.gemini/config/skills/ui-continuity-craft/`
- **Claude Code**: Copy `skills/ui-continuity-craft/` into `~/.claude/skills/ui-continuity-craft/` (or `.claude/skills/` in your repo)
- **Cursor**: Copy `skills/ui-continuity-craft/SKILL.md` to `.cursor/rules/ui-continuity-craft.mdc`
- **Chinese Spec**: Use `skills/ui-continuity-craft/SKILL.zh-CN.md`

---

## What Makes Continuity● Different

| Capability | Static Inspiration Galleries | Component Marketplaces | **Continuity●** |
| :--- | :---: | :---: | :---: |
| Live 60fps native code (zero MP4 loops) | ❌ | ✅ | **✅ (incl. WebGL2 optics)** |
| Side-by-side `Default AI` vs. `Continuity●` split view | ❌ | ❌ | **✅ (all 50 studies)** |
| Global `0.3× Slow-Mo` motion inspection | ❌ | ❌ | **✅** |
| Hands-on interactive playgrounds (drag, tilt, scrub, click) | ❌ | Partial | **✅ (13 flagship studies)** |
| Framework-agnostic (`Web`, `iOS`, `Android`, `Flutter`, `Electron`) | — | React-locked | **✅** |
| Bilingual `EN / 中文` Agent Skill (`SKILL.md`) | ❌ | ❌ | **✅** |

---

## The 8 Editions · 50 Studies

| Edition | Focus | Count | Signature Studies | Interactive |
| :--- | :--- | :---: | :--- | :--- |
| **1.0 Spatial** | Shared-element FLIP & layout continuity | 8 | Shared-Element Navigation, Card Pull-to-Dismiss, Elastic Shared Tab Capsule | `1.7` Click tabs |
| **2.0 State** | Organic container & feedback state loops | 6 | Auto-Height Dynamic Island, Morphing Action Button, Calm AI Streaming | — |
| **3.0 Physics** | Spring velocity, magnetism & inertia | 6 | Elastic Velocity Slider, Magnetic Pull Button, Gaussian Dock, 3D Titanium Tilt | `3.2`, `3.3`, `3.4`, `3.6` |
| **4.0 Instruments** | Precision tactile micro-instruments | 6 | Vernier Optical Caliper, Precision Radial Dial, Scrubber Counters | — |
| **5.0 Optics** | Real-time WebGL2 shaders & spatial depth | 6 | **WebGL2 Liquid Glass Lens**, **Fluted Ribbed Glass Curtain**, 7×7 Color Loupe, Magnetic Vector Field | `5.1`, `5.2`, `5.4`, `5.6` |
| **6.0 Acoustic** | Organic waveforms & data choreography | 6 | Harmonic Voice Wave, Crosshair Sparkline Scrub, Live Waveform Audio Scrubber | `6.2`, `6.6` |
| **7.0 Desktop** | Power-user macOS / IDE workflows | 6 | `⌘K` Breadcrumb Drill, Safe-Triangle Submenu, Marquee Lasso, Snap-to-Grid Guides | — |
| **8.0 Hardware** | Braun / Nothing industrial hardware metaphors | 6 | Dieter Rams Physical Toggle, **Nothing 17×17 Glyph LED Matrix**, Mechanical Keycaps | `8.1`, `8.3` |

![WebGL2 Optics Edition](./assets/preview-optics.png)

![Industrial Hardware Edition](./assets/preview-hardware.png)

---

## Run the Interactive Gallery Locally

```bash
git clone https://github.com/<your-github-username>/continuity-craft.git
cd continuity-craft
npm install
npm run dev
```

Open `http://localhost:5173`.

## Deploy in One Command

- **Vercel**: `npx vercel --prod`
- **Cloudflare Pages**: `npm run build && npx wrangler pages deploy dist --project-name continuity-craft`
- **GitHub Pages**: Push to `main` — `.github/workflows/deploy-pages.yml` builds and deploys automatically.

---

## Core Engineering Rules (Baked into `SKILL.md`)

1. **Zero bloat** — Upgrade transitions inside the existing codebase; never force new heavy animation dependencies.
2. **GPU-only compositing** — Animate `transform` and `opacity` (plus WebGL2 where optical glass is requested).
3. **Anti-ghosting opacity windows** — Fade outgoing elements out within `25%–35%`; fade incoming elements in past `45%–55%`.
4. **Desktop speed calibration** — Desktop durations run at ~`2/3` of mobile durations.
5. **Interruptible & accessible** — Always reversible mid-flight, with a `~150ms` fade fallback under `prefers-reduced-motion: reduce`.

## License

[MIT](./LICENSE)
