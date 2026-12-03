# Continuity●

**56 live 60fps studies in interface continuity — an anti-AI-slop UI motion skill & interactive craft museum for Claude Code, Cursor, Codex, and Google Antigravity.**

[**Live Interactive Studio ↗**](https://woyun520.github.io/continuity-craft/) · [English](./README.md) · [简体中文](./README.zh-CN.md)

![Continuity● — Framer Pitch-Black Optical Theater](./assets/preview-monograph-hero.png)

AI coding agents are fast at shipping static screens, and terrible at motion: modals teleport in, tabs snap abruptly, glass is faked with flat `backdrop-filter: blur()`, and AI responses jank across layout jumps.

**Continuity●** solves UI motion craft in two ways:
1. **A 56-pattern Agent Skill (`skills/ui-continuity-craft/SKILL.md`)** covering Editions **1.0 through 9.0** (including **AI Agent Native UI**) — framework-agnostic engineering specs in both **English** and **Chinese**.
2. **A zero-video, pure-code 60fps interactive craft museum** built in native **WebGL2, Canvas 2D, SVG, and GPU-composited CSS**, featuring an opening **6×6 Luminous Specimen Matrix**, **Live Studio with synchronized Before (`Default AI`) vs. After (`Continuity●`) Compare**, **frame-by-frame scrubber & live physics oscilloscope**, **0.3× Slow-Mo**, and a **full-app interactive Playground**.

![6×6 Luminous Specimen Matrix](./assets/preview-wall-6x6.png)

---

## Install the Agent Skill

### One-line CLI (`agentskills.io`)
```bash
npx skills add WoYun520/continuity-craft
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
| Live 60fps native code (zero MP4 loops) | ❌ | ✅ | **✅ (WebGL2 + Canvas + SVG + FLIP)** |
| Side-by-side `Default AI` vs. `Continuity●` synced compare | ❌ | ❌ | **✅ (all 56 studies)** |
| Frame-by-frame timeline scrubber + live physics oscilloscope | ❌ | ❌ | **✅ (with `0.3× Slow-Mo`)** |
| Hands-on interactive studies & full-app Playground switch | ❌ | Partial | **✅ (15 interactive studies + Playground)** |
| Framework-agnostic (`Web`, `iOS`, `Android`, `Flutter`, `Electron`) | — | React-locked | **✅** |
| Bilingual `EN / 中文` Agent Skill (`SKILL.md`) & scenario packs | ❌ | ❌ | **✅** |

![Interactive Live Studio & Optical Theater](./assets/preview-studio-theater.png)

---

## The 9 Editions · 56 Studies

| Edition | Focus | Count | Signature Studies | Interactive |
| :--- | :--- | :---: | :--- | :--- |
| **1.0 Spatial** | Shared-element FLIP & layout continuity | 8 | Shared-Element Navigation, Card Pull-to-Dismiss, Elastic Shared Tab Capsule | `1.7` Click tabs |
| **2.0 State** | Organic container & feedback state loops | 6 | Auto-Height Dynamic Island, Morphing Action Button, Calm AI Streaming | — |
| **3.0 Physics** | Spring velocity, magnetism & inertia | 6 | Elastic Velocity Slider, Magnetic Pull Button, Gaussian Dock, 3D Titanium Tilt | `3.2`, `3.3`, `3.4`, `3.6` |
| **4.0 Instruments** | Precision tactile micro-instruments | 6 | Vernier Optical Caliper, Precision Radial Dial, Scrubber Counters | — |
| **5.0 Optics** | Real-time WebGL2 shaders & spatial depth | 6 | **WebGL2 Liquid Glass Lens**, **Fluted Ribbed Glass Curtain**, Elastic Node Wire, 7×7 Loupe | `5.1`, `5.2`, `5.3`, `5.4`, `5.6` |
| **6.0 Acoustic** | Organic waveforms & data choreography | 6 | Harmonic Voice Wave, Crosshair Sparkline Scrub, Live Waveform Audio Scrubber | `6.2`, `6.6` |
| **7.0 Desktop** | Power-user macOS / IDE workflows | 6 | `⌘K` Breadcrumb Drill, Safe-Triangle Submenu, Marquee Lasso, Snap-to-Grid Guides | — |
| **8.0 Hardware** | Braun / Nothing industrial hardware metaphors | 6 | Dieter Rams Physical Toggle, **Nothing 17×17 Glyph LED Matrix**, Mechanical Keycaps | `8.1`, `8.3` |
| **9.0 AI Agent** | Agentic native UI & streaming continuity | 6 | **Voice Fluid Orb**, Thinking Trace Fold, Artifact FLIP Split, Inline Diff Stream, **Agent Swarm** | `9.1`, `9.2` |

![Live Playground — Flip One Switch](./assets/preview-playground.png)

![Real-Time Optics Chapter Spread](./assets/preview-chapter-spread.png)

---

## Run Locally

```bash
git clone https://github.com/WoYun520/continuity-craft.git
cd continuity-craft
npm install
npm run dev
```

Open `http://localhost:5173`.

## Deploy

- **GitHub Pages**: Automatically built and deployed via `.github/workflows/deploy-pages.yml` on every push to `main`.
- **Vercel**: `npx vercel --prod`
- **Cloudflare Pages**: `npm run build && npx wrangler pages deploy dist --project-name continuity-craft`

---

## Core Engineering Rules (Baked into `SKILL.md`)

1. **Zero bloat** — Upgrade transitions inside the existing codebase; never force heavy third-party animation dependencies.
2. **GPU-only compositing** — Animate `transform` and `opacity` (plus WebGL2 where optical glass is requested).
3. **Anti-ghosting opacity windows** — Fade outgoing elements out within `25%–35%`; fade incoming elements in past `45%–55%`.
4. **Desktop speed calibration** — Desktop durations run at ~`2/3` of mobile durations.
5. **Interruptible & accessible** — Always reversible mid-flight, with a `~150ms` fade fallback under `prefers-reduced-motion: reduce`.

## License

[MIT](./LICENSE)
