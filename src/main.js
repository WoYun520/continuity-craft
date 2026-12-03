import './styles/main.css';
import { CHAPTERS, PATTERNS, buildFullSkillPrompt, buildSkillMarkdown, CLI_SNIPPETS } from './data/catalog.js';
import { INTERACTIVE_HINTS, easeApple, easeSpring, openHoldClose } from './demos/math.js';
import { DemoScheduler, LOOP_DURATION, quantizeBeforeTime } from './demos/registry.js';
import { foley } from './audio/foley.js';
import { mountLivePlayground } from './playground/live-playground.js';
import { mountWallParticles } from './wall/prism-particles.js';
import { initMaterialTextures } from './materials/paper-textures.js';
import {
  attachSharedPill,
  runFlipGridReflow,
  flyTileToStudio,
  setModalAnchorFromEvent,
} from './motion/site-continuity.js';

/* 8-Edition Chromatic Identity System (OpenAI-restrained museum pigments) */
const EDITION_META = {
  '1.0': {
    short: 'Spatial',
    shortZh: '空间连续',
    color: '#2563EB',
    wash: 'rgba(37, 99, 235, 0.085)',
    glow: 'rgba(37, 99, 235, 0.22)',
    ambient: 'rgba(37, 99, 235, 0.11)',
    law: 'FLIP Transform · 0 Layout Shift',
  },
  '2.0': {
    short: 'State',
    shortZh: '流体变形',
    color: '#7C3AED',
    wash: 'rgba(124, 58, 237, 0.085)',
    glow: 'rgba(124, 58, 237, 0.22)',
    ambient: 'rgba(124, 58, 237, 0.105)',
    law: 'Shared Container · Fluid Morph',
  },
  '3.0': {
    short: 'Tactile',
    shortZh: '触感物理',
    color: '#EA580C',
    wash: 'rgba(234, 88, 12, 0.085)',
    glow: 'rgba(234, 88, 12, 0.22)',
    ambient: 'rgba(234, 88, 12, 0.10)',
    law: 'Spring RK4 · Rubber-Band Damping',
  },
  '4.0': {
    short: 'Precision',
    shortZh: '精密排版',
    color: '#059669',
    wash: 'rgba(5, 150, 105, 0.085)',
    glow: 'rgba(5, 150, 105, 0.2)',
    ambient: 'rgba(5, 150, 105, 0.10)',
    law: 'Tabular Numerals · Zero Jitter',
  },
  '5.0': {
    short: 'Optics',
    shortZh: '实时光学',
    color: '#0284C7',
    wash: 'rgba(2, 132, 199, 0.085)',
    glow: 'rgba(14, 165, 233, 0.24)',
    ambient: 'rgba(14, 165, 233, 0.12)',
    law: 'GLSL ES 3.00 · SDF Refraction',
  },
  '6.0': {
    short: 'Acoustic',
    shortZh: '声景氛围',
    color: '#DB2777',
    wash: 'rgba(219, 39, 119, 0.085)',
    glow: 'rgba(219, 39, 119, 0.2)',
    ambient: 'rgba(219, 39, 119, 0.10)',
    law: 'Harmonic Envelope · Phase Sync',
  },
  '7.0': {
    short: 'Desktop',
    shortZh: '桌面光标',
    color: '#D97706',
    wash: 'rgba(217, 119, 6, 0.09)',
    glow: 'rgba(217, 119, 6, 0.2)',
    ambient: 'rgba(217, 119, 6, 0.10)',
    law: 'Magnetic Inertia · Spatial Focus',
  },
  '8.0': {
    short: 'Hardware',
    shortZh: '工业硬件',
    color: '#DC2626',
    wash: 'rgba(220, 38, 38, 0.085)',
    glow: 'rgba(220, 38, 38, 0.22)',
    ambient: 'rgba(220, 38, 38, 0.10)',
    law: 'Machined Detents · Tactile LEDs',
  },
  '9.0': {
    short: 'AI Agent',
    shortZh: 'AI 智能体',
    color: '#4F46E5',
    wash: 'rgba(79, 70, 229, 0.09)',
    glow: 'rgba(99, 102, 241, 0.25)',
    ambient: 'rgba(79, 70, 229, 0.115)',
    law: 'Agentic Continuity · Live Reasoning',
  },
};

const ANCHOR_PICKS = [
  { id: '9.1', label: 'Voice Fluid Orb', labelZh: 'AI 语音液态球' },
  { id: '5.1', label: 'Liquid Glass', labelZh: '液态玻璃' },
  { id: '9.5', label: 'Agent Swarm', labelZh: '多智能体拓扑' },
  { id: '5.3', label: 'Elastic Wire', labelZh: '节点连线' },
  { id: '2.1', label: 'Dynamic Island', labelZh: '灵动岛' },
  { id: '8.1', label: 'Dieter Rams', labelZh: '博朗开关' },
];

const SCENARIO_FILTERS = [
  { key: 'all', label: 'All 56', labelZh: '全部 56', ids: null },
  { key: 'ai-agent', label: 'AI Agent (9.0)', labelZh: 'AI 智能体新品', ids: ['9.1', '9.2', '9.3', '9.4', '9.5', '9.6'] },
  { key: 'interactive', label: 'Interactive', labelZh: '可直接交互', ids: Object.keys(INTERACTIVE_HINTS) },
  { key: 'ai-chat', label: 'AI Chat Pack', labelZh: 'AI 对话组合包', ids: ['9.1', '9.2', '9.3', '9.6', '2.5', '2.1', '5.1'] },
  { key: 'saas', label: 'SaaS & IDE', labelZh: 'SaaS / IDE 包', ids: ['9.4', '9.5', '1.1', '1.4', '4.1', '5.3', '7.3'] },
  { key: 'mobile', label: 'Mobile & iOS', labelZh: '移动端 / iOS 包', ids: ['1.2', '1.3', '2.1', '2.2', '3.2', '3.3', '8.1'] },
];

const WALL_ISLAND_FILTERS = [
  { key: 'all', label: 'All 36', labelZh: '全部 36', ids: null },
  { key: 'agent', label: 'AI Agent', labelZh: 'AI 智能体', ids: ['9.1', '9.2', '9.3', '9.4', '9.5', '9.6', '5.3', '2.1'] },
  { key: 'optics', label: 'Optics', labelZh: '液态光学', ids: ['5.1', '9.1', '5.3', '3.4', '1.1', '6.1'] },
  { key: 'tactile', label: 'Tactile', labelZh: '物理触感', ids: ['3.3', '3.4', '1.4', '1.7', '2.4', '3.1', '3.2', '3.5', '3.6', '1.2', '1.3', '1.6'] },
  { key: 'hardware', label: 'Hardware', labelZh: '工业硬件', ids: ['8.1', '8.2', '8.3', '8.4', '2.4', '1.5', '6.4', '7.1'] },
];

const state = {
  activeId: '5.1',
  lang: 'en',          // 'en' | 'zh'
  studioMode: 'after', // 'after' | 'before' | 'compare'
  filterKey: 'all',
  wallCategory: 'all',
  wallQuery: '',
  wallSearching: false,
  slowMo: false,
  paused: false,
  soundOn: false,
  skillOpen: false,
  skillTab: 'download',
};

const scheduler = new DemoScheduler();
let studioCleanups = [];
let galleryCleanups = [];
let wallCleanups = [];
let wallAuroraTimer = null;
let wallParticlesCtrl = null;
let wallCloseTimer = null;
let playgroundCtrl = null;
let toastTimer = null;
let searchHighlightIdx = -1;
const sharedPills = {};

function editionMeta(ed) {
  return EDITION_META[ed] || EDITION_META['5.0'];
}

function applyActiveEditionTheme(ed) {
  const root = document.documentElement;
  // Single disciplined physical signal accent (Braun / Leica International Vermilion)
  root.style.setProperty('--active-accent', '#D9481F');
  root.style.setProperty('--active-wash', 'rgba(217, 72, 31, 0.08)');
  root.style.setProperty('--active-glow', 'rgba(217, 72, 31, 0.22)');
}

function hydrateFromURL() {
  try {
    const params = new URLSearchParams(window.location.search);
    const study = params.get('study');
    const mode = params.get('mode');
    const lang = params.get('lang');
    const pack = params.get('pack');
    if (study && PATTERNS.some((p) => p.id === study)) state.activeId = study;
    if (mode && ['after', 'before', 'compare'].includes(mode)) state.studioMode = mode;
    if (lang && ['en', 'zh'].includes(lang)) state.lang = lang;
    if (pack && SCENARIO_FILTERS.some((f) => f.key === pack)) state.filterKey = pack;
  } catch {}
}

function syncURL() {
  try {
    const wallOpen = document.getElementById('wall-overlay')?.classList.contains('open');
    const params = new URLSearchParams();
    if (!wallOpen) params.set('study', state.activeId);
    if (state.studioMode !== 'after') params.set('mode', state.studioMode);
    if (state.lang !== 'en') params.set('lang', state.lang);
    if (state.filterKey !== 'all') params.set('pack', state.filterKey);
    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? '?' + qs : ''}${window.location.hash}`;
    window.history.replaceState(null, '', nextUrl);
  } catch {}
}

function showToast(msg) {
  const el = document.getElementById('site-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

async function copyText(text, label) {
  foley.playChime();
  try {
    await navigator.clipboard.writeText(text);
    showToast(state.lang === 'zh' ? `已复制 ${label}` : `Copied ${label}`);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast(state.lang === 'zh' ? `已复制 ${label}` : `Copied ${label}`);
  }
}

function downloadSkillFile() {
  foley.playChime();
  const md = buildSkillMarkdown(state.lang);
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = state.lang === 'zh' ? 'SKILL.zh-CN.md' : 'SKILL.md';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast(state.lang === 'zh' ? `已下载 ${a.download}` : `Downloaded ${a.download}`);
}

/* ================= Live Physics Curve Evaluator (for Real-Time Oscilloscope) ================= */
function evalStudyCurve(pattern, loopT) {
  const curve = (pattern?.curve || '').toLowerCase();
  if (curve.includes('glsl') || curve.includes('sine') || curve.includes('harmonic') || pattern?.edition === '5.0' || pattern?.edition === '6.0' || pattern?.id === '9.1') {
    const ph = (loopT / LOOP_DURATION) * Math.PI * 2;
    return 0.5 + 0.44 * Math.sin(ph);
  }
  if (curve.includes('spring') || curve.includes('1.22') || curve.includes('rk4') || pattern?.edition === '3.0' || pattern?.edition === '8.0') {
    // Physical spring open-hold-close with authentic overshoot peak
    if (loopT < 0.75) return 0;
    if (loopT < 1.55) return easeSpring((loopT - 0.75) / 0.8) * 0.86;
    if (loopT < 3.65) return 0.86;
    if (loopT < 4.4) return (1 - easeSpring((loopT - 3.65) / 0.75)) * 0.86;
    return 0;
  }
  return openHoldClose(loopT, 0.75, 0.85, 3.65, 0.75) * 0.92;
}

function renderOscilloscopePaths(pattern) {
  const contPath = document.getElementById('osc-cont-path');
  const defPath = document.getElementById('osc-def-path');
  if (!contPath || !defPath) return;

  const W = 320;
  const H = 48;
  const padY = 6;
  const steps = 96;
  const ptsCont = [];
  const ptsDef = [];

  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const t = u * LOOP_DURATION;
    const x = (u * W).toFixed(1);
    const yCont = (H - padY - evalStudyCurve(pattern, t) * (H - padY * 2)).toFixed(1);
    const tDef = quantizeBeforeTime(t);
    const yDef = (H - padY - evalStudyCurve(pattern, tDef) * (H - padY * 2)).toFixed(1);
    ptsCont.push(`${i === 0 ? 'M' : 'L'} ${x} ${yCont}`);
    ptsDef.push(`${i === 0 ? 'M' : 'L'} ${x} ${yDef}`);
  }

  contPath.setAttribute('d', ptsCont.join(' '));
  defPath.setAttribute('d', ptsDef.join(' '));
}

function updateLiveTelemetry(loopT) {
  const pct = (loopT / LOOP_DURATION) * 100;
  const fill = document.getElementById('scrubber-fill');
  const thumb = document.getElementById('scrubber-thumb');
  const clock = document.getElementById('scrubber-clock');
  if (fill) fill.style.width = `${pct.toFixed(2)}%`;
  if (thumb) thumb.style.left = `${pct.toFixed(2)}%`;
  if (clock) clock.textContent = `${loopT.toFixed(2)}s / 6.0s`;

  const p = PATTERNS.find((x) => x.id === state.activeId);
  const bead = document.getElementById('osc-bead');
  const halo = document.getElementById('osc-bead-halo');
  const guide = document.getElementById('osc-playhead');
  const readout = document.getElementById('osc-readout');
  if (p && bead && halo && guide) {
    const W = 320;
    const H = 48;
    const padY = 6;
    const u = loopT / LOOP_DURATION;
    const val = evalStudyCurve(p, loopT);
    const cx = (u * W).toFixed(1);
    const cy = (H - padY - val * (H - padY * 2)).toFixed(1);
    bead.setAttribute('cx', cx);
    bead.setAttribute('cy', cy);
    halo.setAttribute('cx', cx);
    halo.setAttribute('cy', cy);
    guide.setAttribute('x1', cx);
    guide.setAttribute('x2', cx);
    if (readout) readout.textContent = `t=${loopT.toFixed(2)}s · y=${val.toFixed(2)}`;
  }
}

function renderShell() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <!-- Mobile Compact Header -->
    <header class="mobile-top">
      <a class="rail-brand" href="#top">
        <span class="rail-orb"></span>
        <span>Continuity</span>
      </a>
      <div style="display:flex;gap:6px">
        <button class="oai-btn" id="mob-lang" type="button">EN / 中文</button>
        <button class="oai-btn primary" id="mob-skill" type="button">Install Skill</button>
      </div>
    </header>

    <div class="oai-shell" id="top">
      <!-- Fixed Warm-Stone Editorial Navigation Rail (Zero Rainbow Dots) -->
      <aside class="left-rail" aria-label="Archive navigation">
        <div>
          <a class="rail-brand" href="#top" id="brand-home">
            <span class="rail-orb"></span>
            <span>Continuity</span>
          </a>

          <nav class="rail-nav-group" id="rail-group-explore">
            <div class="rail-section-lbl" id="lbl-explore">Explore</div>
            <a class="rail-link active" href="#studio" data-rail="studio">
              <span class="rail-link-l">
                <span class="rail-dot"></span>
                <span id="nav-studio-txt">Live Studio</span>
              </span>
              <span class="rail-num">60fps</span>
            </a>
            <a class="rail-link" href="#playground" data-rail="playground">
              <span class="rail-link-l">
                <span class="rail-dot"></span>
                <span id="nav-pg-txt">Playground</span>
              </span>
              <span class="rail-num">APP</span>
            </a>
            <button class="rail-link" id="open-wall-btn" type="button">
              <span class="rail-link-l">
                <span class="rail-dot"></span>
                <span id="nav-wall-txt">6×6 Matrix</span>
              </span>
              <span class="rail-num">36</span>
            </button>
            <a class="rail-link" href="#chapters" data-rail="all">
              <span class="rail-link-l">
                <span class="rail-dot"></span>
                <span id="nav-all-txt">All Specimens</span>
              </span>
              <span class="rail-num">56</span>
            </a>
          </nav>

          <nav class="rail-nav-group" id="rail-group-editions">
            <div class="rail-section-lbl" id="lbl-editions">Editions</div>
            ${CHAPTERS.map((ch) => {
              const m = editionMeta(ch.id);
              return `
              <a class="rail-link" href="#chapter-${ch.id}" data-rail-ch="${ch.id}">
                <span class="rail-link-l">
                  <span class="rail-dot"></span>
                  <span data-ed-short="${ch.id}">${m.short}</span>
                </span>
                <span class="rail-num">${ch.id}</span>
              </a>
            `;
            }).join('')}
          </nav>
        </div>

        <div class="rail-bottom">
          <div class="rail-util-row">
            <button class="oai-btn" id="rail-lang" type="button" style="padding:0 10px;font-size:12px">EN / 中文</button>
            <button class="oai-btn" id="rail-sound" type="button" style="padding:0 10px;font-size:12px" title="Toggle procedural hardware foley">
              <span class="sound-dot"></span>
              <span id="sound-lbl">Sound</span>
            </button>
          </div>
          <button class="oai-btn primary full" id="rail-skill" type="button">Install Skill</button>
        </div>
      </aside>

      <!-- Main Warm Stone Tabletop Canvas + Elevated Cotton Paper Sheet -->
      <main class="oai-canvas">
        <div class="oai-inner paper-sheet">
          <span class="paper-crop tl" aria-hidden="true"></span>
          <span class="paper-crop tr" aria-hidden="true"></span>
          <!-- Swiss Monograph Editorial Opening -->
          <section class="calm-opening">
            <div class="opening-spec-strip">
              <span class="spec-crosshair" aria-hidden="true">+</span>
              <span class="opening-eyebrow-txt" id="eyebrow-txt">MONOGRAPH NO. 01–09 · 56 LIVE SPECIMENS · 60FPS NATIVE</span>
              <span class="spec-rule-line" aria-hidden="true"></span>
              <span class="spec-meta-coord">WEBGL2 / CANVAS / FLIP</span>
              <span class="spec-crosshair" aria-hidden="true">+</span>
            </div>

            <h1 class="opening-headline">
              <span>Motion that feels</span>
              <span class="emotive-point-inline" id="emotive-orb" title="Click for a surprise study"></span>
              <em class="headline-serif">inevitable.</em>
            </h1>

            <div class="opening-sub-grid">
              <p class="opening-sub">
                Fifty-six live interface continuity specimens—including AI Agent native UI—built in pure WebGL2, Canvas, SVG, and CSS. Compare Default AI against Continuity● side-by-side, scrub frame-by-frame, and copy production prompts.
              </p>
              <p class="opening-sub-zh">
                56 项原生纯代码 60fps 交互连续性标本（含 AI Agent 液态球 / 思维链 / 生成式卡片 / 流式 Diff）——零录屏，双屏同频对照，逐帧搓条。
              </p>
            </div>

            <div class="opening-tools-row">
              <div class="search-bar-row">
                <span class="oai-search-icon" aria-hidden="true">⌕</span>
                <input
                  class="oai-search-box"
                  id="study-search"
                  type="search"
                  autocomplete="off"
                  placeholder="Search 56 studies (e.g. voice orb, liquid glass, 思维链, Diff, Nothing)..."
                />
                <span class="search-kbd-hint" aria-hidden="true">⌘K</span>
                <div class="search-results-pop" id="search-results" role="listbox"></div>
              </div>

              <!-- Monochrome Tactile Quick-Jump Index Chips -->
              <div class="anchor-pills-row" id="anchor-pills" role="group" aria-label="Featured studies">
                ${ANCHOR_PICKS.map((pick) => `
                  <button
                    class="anchor-chip${pick.id === state.activeId ? ' active' : ''}"
                    data-pick-id="${pick.id}"
                    type="button"
                  >
                    <span class="anchor-chip-idx">${pick.id}</span>
                    <span data-pick-lbl="${pick.id}">${pick.label}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          </section>

          <!-- Expansive Interactive Specimen Studio + Docked Frame Scrubber Transport -->
          <section class="studio-section" id="studio">
            <div class="studio-viewport-card" id="studio-card">
              <div class="studio-stage-shell">
                <div class="studio-top-bar">
                  <div class="studio-top-left">
                    <button class="studio-back-matrix" id="studio-back-matrix" type="button" title="Return to 6×6 Luminous Matrix">
                      <span>←</span>
                      <span id="studio-back-matrix-txt">6×6 Matrix</span>
                    </button>
                    <div class="studio-badge">
                      <span class="blue-dot"></span>
                      <span id="studio-badge-txt">5.1 · Real-Time Optics</span>
                    </div>
                  </div>
                  <div class="studio-mode-group" id="studio-mode-group" role="group" aria-label="Studio playback mode">
                    <button class="mode-pill active" data-studio-mode="after" type="button">Continuity</button>
                    <button class="mode-pill" data-studio-mode="before" type="button">Default AI</button>
                    <button class="mode-pill" data-studio-mode="compare" type="button">Compare</button>
                    <button class="mode-pill mode-pill-slow" id="studio-slowmo" type="button">0.3×</button>
                  </div>
                </div>

                <div class="studio-live-area" id="studio-live-area"></div>
              </div>

              <!-- Docked Precision Transport Bar (Play/Pause + Synced Timeline Scrubber + Share Link) -->
              <div class="studio-transport">
                <div class="transport-left">
                  <button class="transport-play-btn" id="studio-play-btn" type="button" aria-label="Play or pause" title="Play / Pause (Space)">❚❚</button>
                  <div class="transport-stepper">
                    <button class="step-btn" id="studio-prev" type="button" aria-label="Previous study">‹</button>
                    <span id="studio-bottom-title">5.1 WebGL2 Liquid Glass Lens</span>
                    <button class="step-btn" id="studio-next" type="button" aria-label="Next study">›</button>
                  </div>
                </div>

                <div class="transport-scrubber-wrap">
                  <div class="scrubber-track" id="studio-scrubber" role="slider" aria-label="Timeline scrubber" aria-valuemin="0" aria-valuemax="6" aria-valuenow="0">
                    <div class="scrubber-rail">
                      <div class="scrubber-fill" id="scrubber-fill"></div>
                      <div class="scrubber-thumb" id="scrubber-thumb"></div>
                    </div>
                  </div>
                  <span class="scrubber-clock" id="scrubber-clock">0.00s / 6.0s</span>
                </div>

                <button class="transport-share-btn" id="studio-share-btn" type="button" title="Copy deep link to this study">
                  <span>↗</span>
                  <span id="share-btn-txt">Share</span>
                </button>
              </div>
            </div>

            <!-- Clean 2-Column OpenAI Spec Strip + Live Physics Curve Oscilloscope -->
            <div class="studio-spec-strip">
              <div class="spec-pane">
                <div class="spec-pane-hdr">
                  <span class="spec-pane-lbl">
                    <span class="spec-lbl-dot"></span>
                    <span id="spec-title-lbl">AI Prompt · 5.1 WebGL2 Liquid Glass Lens</span>
                  </span>
                  <button class="oai-btn" id="spec-lang-btn" type="button" style="height:28px;padding:0 10px;font-size:11.5px">EN / 中文</button>
                </div>
                <p class="spec-prompt-text" id="spec-prompt"></p>
                <div class="spec-pane-foot">
                  <div class="spec-meta-tags" id="spec-meta"></div>
                  <button class="oai-btn primary" id="spec-copy-prompt" type="button">Copy Prompt</button>
                </div>
              </div>

              <div class="spec-pane">
                <div class="spec-pane-hdr">
                  <span class="spec-pane-lbl">
                    <span class="spec-lbl-dot"></span>
                    <span id="recipe-lbl">Core Recipe & Motion Curve</span>
                  </span>
                  <button class="oai-btn" id="spec-copy-code" type="button" style="height:28px;padding:0 11px;font-size:11.5px">Copy Code</button>
                </div>

                <!-- Real-Time Physics Curve Oscilloscope -->
                <div class="oscilloscope-box" aria-label="Live motion curve telemetry">
                  <div class="osc-top">
                    <span class="osc-legend">
                      <span><i style="display:inline-block;width:8px;height:2px;background:var(--active-accent);border-radius:2px"></i>Continuity●</span>
                      <span><i style="display:inline-block;width:8px;height:1.5px;border-top:1.5px dashed rgba(13,13,15,0.34)"></i>Default AI</span>
                    </span>
                    <span id="osc-readout">t=0.00s · y=0.00</span>
                  </div>
                  <svg class="osc-svg" viewBox="0 0 320 48" preserveAspectRatio="none">
                    <line x1="0" y1="24" x2="320" y2="24" stroke="rgba(13,13,15,0.06)" stroke-width="1"/>
                    <line id="osc-playhead" x1="0" y1="2" x2="0" y2="46" stroke="rgba(13,13,15,0.12)" stroke-width="1" stroke-dasharray="2 2"/>
                    <path id="osc-def-path" d="" fill="none" stroke="rgba(13,13,15,0.28)" stroke-width="1.35" stroke-dasharray="3 3"/>
                    <path id="osc-cont-path" d="" fill="none" stroke="var(--active-accent)" stroke-width="2" stroke-linecap="round"/>
                    <circle id="osc-bead-halo" cx="0" cy="24" r="6" fill="var(--active-glow)"/>
                    <circle id="osc-bead" cx="0" cy="24" r="3" fill="var(--active-accent)" stroke="#FFFFFF" stroke-width="1.5"/>
                  </svg>
                </div>

                <pre class="spec-code-pre" id="spec-code"></pre>
                <div class="spec-pane-foot">
                  <span style="font-size:12px;color:var(--ink-muted)">GPU-composited · Interruptible · Reduced-motion safe</span>
                </div>
              </div>
            </div>
          </section>

          <!-- Swiss Architectural 3-Column Specification Strip -->
          <section class="oai-pillars" aria-label="Studio architecture">
            <div class="pillar-item">
              <div class="pillar-num">01 / NATIVE</div>
              <div class="pillar-title">56 Live Native Engines</div>
              <p class="pillar-desc">Real-time WebGL2 shaders, Canvas 2D physics, SVG curves, and FLIP transforms running at 60fps—zero prerecorded videos.</p>
              <p class="pillar-desc-zh">全部由原生 WebGL2、Canvas、SVG 与 CSS 实时演算，60fps 真交互，拒绝任何录屏视频。</p>
            </div>

            <div class="pillar-item">
              <div class="pillar-num">02 / TELEMETRY</div>
              <div class="pillar-title">Synced Compare & Scrubber</div>
              <p class="pillar-desc">Scrub Default AI's stepped teleports next to Continuity● springs frame-by-frame on one locked clock with live curves.</p>
              <p class="pillar-desc-zh">同一全局时钟双屏对照并支持逐帧时间轴搓条，配合实时物理示波器，完整构图零割裂。</p>
            </div>

            <div class="pillar-item">
              <div class="pillar-num">03 / SKILL</div>
              <div class="pillar-title">Scenario Packs & SKILL.md</div>
              <p class="pillar-desc">Copy single EN/中文 prompts, grab curated product bundles for AI Chat or SaaS, or install SKILL.md in one click.</p>
              <p class="pillar-desc-zh">支持单项 Prompt 复制、按产品场景一键打包复制组合规范，或直接安装完整 SKILL.md。</p>
            </div>
          </section>

          <!-- Stage 3: Full-App Interactive Micro-Product Playground + Dieter Rams Master Switch -->
          <section class="pg-section" id="playground"></section>

          <!-- Curated Scenario Filter & Prompt Bundle Bar -->
          <div class="filter-bar" id="filter-bar" role="region" aria-label="Curated scenario filters">
            <div class="filter-pills" id="filter-pills">
              ${SCENARIO_FILTERS.map((f) => {
                const count = f.ids ? f.ids.length : PATTERNS.length;
                return `
                  <button class="filter-pill${f.key === state.filterKey ? ' active' : ''}" data-filter-key="${f.key}" type="button">
                    <span data-filter-lbl="${f.key}">${f.label}</span>
                    <span class="filter-pill-count">${count}</span>
                  </button>
                `;
              }).join('')}
            </div>
            <button class="bundle-copy-btn" id="copy-bundle-btn" type="button"></button>
          </div>

          <!-- All 8 Chromatic Editorial Chapters -->
          <section class="chapters-flow" id="chapters"></section>

          <!-- Signature Pitch-Black Monograph Closing Plate -->
          <footer class="sig-footer">
            <div class="sig-footer-top">
              <div class="sig-footer-col">
                <div class="sig-footer-kicker">ARCHIVE · EDITIONS 01–09</div>
                <p class="sig-footer-copy" id="sig-footer-copy">
                  Fifty-six live studies in interface continuity—native WebGL2, Canvas 2D, SVG, and FLIP physics. Zero prerecorded video.
                </p>
              </div>
              <div class="sig-footer-actions">
                <button class="sig-btn" id="footer-matrix-btn" type="button">← 6×6 Matrix</button>
                <button class="sig-btn primary" id="footer-skill-btn" type="button">Install SKILL.md</button>
                <a class="sig-btn" href="#top" id="footer-top-btn">Top ↑</a>
              </div>
            </div>
            <div class="sig-footer-wordmark" aria-hidden="true">
              <span>Continuity</span><em class="sig-dot">●</em>
            </div>
            <div class="sig-footer-bar">
              <span>CONTINUITY CRAFT ARCHIVE · 60FPS NATIVE</span>
              <span>⌘K SEARCH · SPACE PAUSE · C COMPARE</span>
            </div>
          </footer>
        </div>
      </main>
    </div>

    <!-- Install Skill Modal -->
    <div class="modal-backdrop" id="skill-backdrop" aria-hidden="true" role="dialog" aria-modal="true">
      <div class="skill-shell">
        <div class="modal-hdr">
          <div>
            <div style="font-size:12px;color:var(--ink-muted);margin-bottom:2px">Agent Skill · Editions 1.0–9.0 (56 Patterns)</div>
            <h2 style="font-size:20px;font-weight:600;letter-spacing:-0.02em">Install Continuity Skill</h2>
          </div>
          <button class="modal-close" id="skill-close" type="button" aria-label="Close">✕</button>
        </div>
        <div class="modal-tabs">
          <div class="tab-pill-group" id="skill-tab-group">
            <button class="tab-btn skill-tab active" data-skill-tab="download" type="button">SKILL.md</button>
            <button class="tab-btn skill-tab" data-skill-tab="cli" type="button">CLI Setup</button>
            <button class="tab-btn skill-tab" data-skill-tab="raw" type="button">Raw Prompt</button>
          </div>
          <div class="tab-pill-group" id="skill-lang-group">
            <button class="tab-btn lang-tab active" data-lang="en" type="button">EN</button>
            <button class="tab-btn lang-tab" data-lang="zh" type="button">中文</button>
          </div>
        </div>
        <div class="modal-body" id="skill-body"></div>
        <div class="modal-foot">
          <span style="font-size:12px;color:var(--ink-muted)">Antigravity · Claude Code · Cursor · Codex</span>
          <div style="display:flex;gap:8px">
            <button class="oai-btn" id="skill-copy-all" type="button">Copy All 56</button>
            <button class="oai-btn primary" id="skill-download-btn" type="button">Download SKILL.md</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 6×6 Specimen Matrix — Pure #000000 Void + Luminous Antigravity Particle Field (Landing Opening Screen) -->
    <div class="wall-overlay" id="wall-overlay" aria-hidden="true" role="dialog" aria-modal="true">
      <canvas class="wall-particles" id="wall-particles" aria-hidden="true"></canvas>
      <div class="wall-bar">
        <div class="wall-bar-l">
          <span class="rail-orb"></span>
          <span class="wall-title" id="wall-title-txt">Continuity● · 6×6 Specimen Matrix</span>
          <span class="wall-sub" id="wall-sub-txt">36 / 56 live 60fps · Click any tile to inspect</span>
        </div>
        <div class="wall-bar-r">
          <button class="wall-ghost-btn" id="wall-lang-btn" type="button">EN / 中文</button>
          <button class="wall-ghost-btn" id="wall-skill-btn" type="button">Install Skill</button>
          <button class="wall-enter-btn" id="wall-close-btn" type="button">Enter Studio ↓</button>
        </div>
      </div>
      <div class="wall-scroll">
        <div class="wall-grid" id="wall-grid"></div>
      </div>

      <!-- 2.1 Adaptive Dynamic Island Floating Command Dock (Category FLIP Filter + Fluid ⌘K Search) -->
      <div class="wall-island-wrap">
        <div class="wall-island" id="wall-island" role="region" aria-label="Matrix filter and search">
          <div class="wall-island-tabs" id="wall-island-tabs" role="tablist">
            ${WALL_ISLAND_FILTERS.map((f) => `
              <button class="wall-island-tab${f.key === 'all' ? ' active' : ''}" data-wall-cat="${f.key}" type="button">
                <span data-wall-cat-lbl="${f.key}">${f.label}</span>
              </button>
            `).join('')}
          </div>

          <div class="wall-island-search-bar" id="wall-island-search-bar">
            <span class="wall-search-icon" aria-hidden="true">⌕</span>
            <input
              class="wall-search-input"
              id="wall-search-input"
              type="text"
              autocomplete="off"
              placeholder="Search 36 specimens (e.g. liquid glass, Diff, Nothing, orb)..."
            />
            <span class="wall-search-count" id="wall-search-count">36 / 36</span>
            <button class="wall-search-close" id="wall-search-close" type="button" aria-label="Close search">✕</button>
          </div>

          <button class="wall-island-search-trigger" id="wall-search-trigger" type="button" title="Search Matrix (⌘K)">
            <span>⌕</span>
            <kbd>⌘K</kbd>
          </button>
        </div>
      </div>
    </div>

    <div class="site-toast" id="site-toast" role="status" aria-live="polite"></div>
  `;
}

/* ================= Interactive OpenAI Emotive Point Orb ================= */
function initEmotiveOrb() {
  const orb = document.getElementById('emotive-orb');
  if (!orb) return;
  window.addEventListener('pointermove', (e) => {
    const r = orb.getBoundingClientRect();
    const cx = r.left + r.width * 0.5;
    const cy = r.top + r.height * 0.5;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist < 280) {
      const pull = (1 - dist / 280) * 6;
      orb.style.transform = `translate(${((dx / Math.max(1, dist)) * pull).toFixed(1)}px, ${((dy / Math.max(1, dist)) * pull).toFixed(1)}px) scale(1.08)`;
    } else {
      orb.style.transform = '';
    }
  }, { passive: true });

  orb.addEventListener('click', () => {
    foley.playChime();
    const pool = PATTERNS.filter((p) => p.id !== state.activeId);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    selectStudioStudy(pick.id);
    showToast(state.lang === 'zh' ? `随机载入 ${pick.id} ${pick.titleZh || pick.title}` : `Loaded ${pick.id} ${pick.title}`);
  });
}

/* ================= Instant Bilingual Search Bar + ⌘K Keyboard Navigation ================= */
function initSearch() {
  const input = document.getElementById('study-search');
  const pop = document.getElementById('search-results');

  const updateHighlight = () => {
    const items = pop.querySelectorAll('.sr-item');
    items.forEach((el, idx) => el.classList.toggle('kbd-active', idx === searchHighlightIdx));
  };

  const renderMatches = (q) => {
    const clean = q.trim().toLowerCase();
    searchHighlightIdx = -1;
    if (!clean) {
      pop.classList.remove('open');
      pop.innerHTML = '';
      return;
    }
    const hits = PATTERNS.filter((p) =>
      p.id.includes(clean)
      || p.title.toLowerCase().includes(clean)
      || p.titleZh.toLowerCase().includes(clean)
      || p.promptEn.toLowerCase().includes(clean)
      || p.promptZh.toLowerCase().includes(clean)
    ).slice(0, 8);

    if (!hits.length) {
      pop.innerHTML = `<div style="padding:12px;font-size:13px;color:var(--ink-muted)">${state.lang === 'zh' ? '未找到匹配标本' : 'No matching studies'}</div>`;
    } else {
      pop.innerHTML = hits.map((p) => {
        const m = editionMeta(p.edition);
        return `
          <button class="sr-item" data-sr-id="${p.id}" type="button">
            <span style="display:inline-flex;align-items:center;gap:8px">
              <span style="width:7px;height:7px;border-radius:999px;background:${m.color};flex-shrink:0"></span>
              <span><strong>${p.id}</strong> ${p.title} ${p.titleZh ? `<span style="color:var(--ink-muted);margin-left:6px">${p.titleZh}</span>` : ''}</span>
            </span>
            <span class="sr-meta">Edition ${p.edition}</span>
          </button>
        `;
      }).join('');
      searchHighlightIdx = 0;
      updateHighlight();
      pop.querySelectorAll('.sr-item').forEach((btn) => {
        btn.addEventListener('click', () => {
          foley.playTick(1420);
          selectStudioStudy(btn.dataset.srId, { scrollToStudio: true });
          input.value = '';
          pop.classList.remove('open');
        });
      });
    }
    pop.classList.add('open');
  };

  input.addEventListener('input', () => renderMatches(input.value));
  input.addEventListener('keydown', (e) => {
    const items = pop.querySelectorAll('.sr-item');
    if (!items.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      searchHighlightIdx = (searchHighlightIdx + 1) % items.length;
      updateHighlight();
      foley.playTick(1100);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      searchHighlightIdx = (searchHighlightIdx - 1 + items.length) % items.length;
      updateHighlight();
      foley.playTick(1220);
    } else if (e.key === 'Enter' && searchHighlightIdx >= 0) {
      e.preventDefault();
      items[searchHighlightIdx].click();
      input.blur();
    } else if (e.key === 'Escape') {
      pop.classList.remove('open');
      input.blur();
    }
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-bar-row')) pop.classList.remove('open');
  });
}

/* ================= Interactive Frame Scrubber ================= */
function initScrubber() {
  const track = document.getElementById('studio-scrubber');
  const playBtn = document.getElementById('studio-play-btn');

  const syncPlayBtn = () => {
    playBtn.textContent = state.paused ? '▶' : '❚❚';
  };

  const togglePause = () => {
    state.paused = !state.paused;
    scheduler.setPaused(state.paused);
    syncPlayBtn();
    foley.playTick(state.paused ? 920 : 1380);
  };

  playBtn.addEventListener('click', togglePause);

  let dragging = false;
  let wasPaused = false;
  const scrubTo = (clientX) => {
    const r = track.getBoundingClientRect();
    if (r.width <= 0) return;
    const u = Math.max(0, Math.min(0.999, (clientX - r.left) / r.width));
    scheduler.setLoopTime(u * LOOP_DURATION);
    foley.playScrub();
  };

  track.addEventListener('pointerdown', (e) => {
    dragging = true;
    wasPaused = state.paused;
    state.paused = true;
    scheduler.setPaused(true);
    syncPlayBtn();
    track.setPointerCapture(e.pointerId);
    scrubTo(e.clientX);
  });
  track.addEventListener('pointermove', (e) => {
    if (dragging) scrubTo(e.clientX);
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    state.paused = wasPaused;
    scheduler.setPaused(wasPaused);
    syncPlayBtn();
  };
  track.addEventListener('pointerup', endDrag);
  track.addEventListener('pointercancel', endDrag);

  scheduler.onFrame((loopT) => updateLiveTelemetry(loopT));

  return { togglePause };
}

/* ================= Expansive Studio + Zero-Tear Side-by-Side Synced Compare ================= */
function mountStudioStage(pattern, { animateSettle = false } = {}) {
  studioCleanups.forEach((fn) => fn());
  studioCleanups = [];

  const card = document.getElementById('studio-card');
  const area = document.getElementById('studio-live-area');
  const isDark = pattern.theme === 'dark';
  card.classList.toggle('theme-dark', isDark);
  area.classList.toggle('is-compare', state.studioMode === 'compare');

  if (animateSettle) {
    area.classList.add('settling');
    requestAnimationFrame(() => requestAnimationFrame(() => area.classList.remove('settling')));
  }

  area.innerHTML = '';

  document.querySelectorAll('[data-studio-mode]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.studioMode === state.studioMode);
  });

  if (state.studioMode === 'compare') {
    const themeCls = isDark ? 'theme-dark' : 'theme-white';
    const deck = document.createElement('div');
    deck.className = 'compare-deck';
    deck.innerHTML = `
      <div class="compare-pane before">
        <div class="compare-pane-hdr">
          <span class="compare-pane-lbl"><span class="compare-dot"></span>BEFORE · Default AI</span>
          <span class="compare-tag">${state.lang === 'zh' ? '硬切 / 无折射' : 'Stepped / Flat'}</span>
        </div>
        <div class="compare-stage ${themeCls}" data-compare-slot="before"></div>
      </div>

      <div class="compare-vs-pill" aria-hidden="true">VS</div>

      <div class="compare-pane after">
        <div class="compare-pane-hdr">
          <span class="compare-pane-lbl"><span class="compare-dot"></span>AFTER · Continuity●</span>
          <span class="compare-tag">${state.lang === 'zh' ? '60fps 同频' : 'Synced 60fps'}</span>
        </div>
        <div class="compare-stage ${themeCls}" data-compare-slot="after"></div>
      </div>
    `;
    area.appendChild(deck);

    studioCleanups.push(scheduler.mount(pattern.id, deck.querySelector('[data-compare-slot="before"]'), { alwaysActive: true, mode: 'before', lockedMode: true }));
    studioCleanups.push(scheduler.mount(pattern.id, deck.querySelector('[data-compare-slot="after"]'), { alwaysActive: true, mode: 'after', lockedMode: true }));
  } else {
    studioCleanups.push(scheduler.mount(pattern.id, area, { alwaysActive: true, mode: state.studioMode, lockedMode: true }));
  }

  // Attach hardware foley triggers if user interacts with tactile demos inside Studio
  const onStageInteract = () => {
    if (pattern.id === '8.1') foley.playToggle(true);
    else if (pattern.id === '8.3') foley.playKeycap();
    else if (pattern.id === '8.4') foley.playTick(1600);
  };
  area.addEventListener('pointerdown', onStageInteract);
  studioCleanups.push(() => area.removeEventListener('pointerdown', onStageInteract));
}

function selectStudioStudy(id, { scrollToStudio = false, animateSettle = true, updateURL = true } = {}) {
  const pattern = PATTERNS.find((p) => p.id === id);
  if (!pattern) return;
  state.activeId = id;

  applyActiveEditionTheme(pattern.edition);
  if (updateURL) syncURL();

  const ch = CHAPTERS.find((c) => c.id === pattern.edition);
  document.getElementById('studio-badge-txt').textContent = `${pattern.id} · ${ch ? (state.lang === 'zh' ? ch.titleZh : ch.title) : pattern.edition}`;
  document.getElementById('studio-bottom-title').textContent = `${pattern.id} ${pattern.title}${state.lang === 'zh' && pattern.titleZh ? ` · ${pattern.titleZh}` : ''}`;

  document.getElementById('spec-title-lbl').textContent = `${state.lang === 'zh' ? 'AI 提示词' : 'AI Prompt'} · ${pattern.id} ${pattern.title}`;
  document.getElementById('spec-prompt').textContent = state.lang === 'zh' ? pattern.promptZh : pattern.promptEn;
  document.getElementById('spec-code').textContent = pattern.code;
  document.getElementById('spec-copy-prompt').textContent = state.lang === 'zh' ? '复制提示词 (中文)' : 'Copy Prompt (EN)';
  document.getElementById('spec-meta').innerHTML = `
    <span>${pattern.curve}</span>
    <span>${pattern.duration}</span>
    ${INTERACTIVE_HINTS[pattern.id] ? `<span style="color:var(--active-accent);font-weight:500">● ${INTERACTIVE_HINTS[pattern.id]}</span>` : ''}
  `;

  renderOscilloscopePaths(pattern);
  updateLiveTelemetry(scheduler.getLoopTime());

  document.querySelectorAll('.oai-card').forEach((card) => {
    card.classList.toggle('active', card.dataset.studyId === id);
  });
  document.querySelectorAll('.anchor-chip[data-pick-id]').forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.pickId === id);
  });

  mountStudioStage(pattern, { animateSettle });

  if (scrollToStudio) {
    document.getElementById('studio').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

/* ================= Curated Scenario Filter + 8 Chromatic Editorial Chapters ================= */
function updateBundleButton() {
  const f = SCENARIO_FILTERS.find((x) => x.key === state.filterKey);
  const btn = document.getElementById('copy-bundle-btn');
  if (!btn) return;

  document.querySelectorAll('.filter-pill[data-filter-key]').forEach((pill) => {
    pill.classList.toggle('active', pill.dataset.filterKey === state.filterKey);
  });

  if (!f || !f.ids) {
    btn.classList.remove('visible');
  } else {
    const lbl = state.lang === 'zh'
      ? `一键打包复制 (${f.ids.length} 条 Prompt)`
      : `Copy Bundle (${f.ids.length} Patterns)`;
    btn.textContent = `✦ ${lbl}`;
    btn.classList.add('visible');
  }
}

function buildScenarioBundlePrompt(filterObj) {
  const items = filterObj.ids.map((id) => PATTERNS.find((p) => p.id === id)).filter(Boolean);
  const header = state.lang === 'zh'
    ? `# Continuity● 场景动效组合规范：${filterObj.labelZh}（共 ${items.length} 条）\n请将以下 UI 连续性动效规范统一应用到当前界面，全部基于 GPU transform/opacity，支持中断与 reduced-motion：\n`
    : `# Continuity● Curated Motion Pack: ${filterObj.label} (${items.length} Patterns)\nApply these GPU-composited, interruptible UI continuity specs consistently across the interface:\n`;
  return header + '\n' + items.map((p) => (
    state.lang === 'zh'
      ? `## ${p.id} ${p.title}（${p.titleZh}）\n- 曲线：${p.curve} · 时长：${p.duration}\n- 提示词：${p.promptZh}\n`
      : `## ${p.id} ${p.title}\n- Curve: ${p.curve} · Duration: ${p.duration}\n- Prompt: ${p.promptEn}\n`
  )).join('\n');
}

function renderChapters() {
  galleryCleanups.forEach((fn) => fn());
  galleryCleanups = [];

  const filterObj = SCENARIO_FILTERS.find((x) => x.key === state.filterKey) || SCENARIO_FILTERS[0];
  const allowSet = filterObj.ids ? new Set(filterObj.ids) : null;

  const host = document.getElementById('chapters');
  host.innerHTML = '';
  const frag = document.createDocumentFragment();

  CHAPTERS.forEach((ch) => {
    const items = PATTERNS.filter((p) => p.edition === ch.id && (!allowSet || allowSet.has(p.id)));
    if (!items.length) return;

    const m = editionMeta(ch.id);
    const sec = document.createElement('section');
    sec.className = 'oai-chapter';
    sec.id = `chapter-${ch.id}`;
    sec.style.setProperty('--ch-accent', m.color);
    sec.style.setProperty('--ch-wash', m.wash);
    sec.style.setProperty('--ch-glow', m.glow);

    sec.innerHTML = `
      <div class="oai-chapter-hdr">
        <div class="oai-chapter-left">
          <div class="oai-chapter-kicker">
            <span class="oai-chapter-fig">FIG. ${ch.id}</span>
            <span class="oai-chapter-law-txt">${m.law}</span>
          </div>
          <div class="oai-chapter-title-row">
            <h2 class="oai-chapter-title">${ch.title}</h2>
            <span class="oai-chapter-zh">${ch.titleZh}</span>
          </div>
          <p class="oai-chapter-thesis" data-chapter="${ch.id}">${state.lang === 'zh' ? ch.thesisZh : ch.thesis}</p>
        </div>
        <div class="oai-chapter-big-num" aria-hidden="true">${ch.num}</div>
      </div>
    `;

    const grid = document.createElement('div');
    grid.className = 'oai-grid';

    items.forEach((p, idx) => {
      const card = document.createElement('article');
      const isFeatured = items.length >= 3 && idx === 0;
      card.className = `oai-card${isFeatured ? ' is-featured' : ''}${p.id === state.activeId ? ' active' : ''}`;
      card.dataset.studyId = p.id;
      card.tabIndex = 0;

      const mat = document.createElement('div');
      mat.className = 'oai-card-mat';

      const stage = document.createElement('div');
      stage.className = `oai-card-stage ${p.theme === 'dark' ? 'theme-dark' : 'theme-white'}`;
      mat.appendChild(stage);

      const meta = document.createElement('div');
      meta.className = 'oai-card-meta';
      const promptExcerpt = state.lang === 'zh' ? p.promptZh : p.promptEn;
      meta.innerHTML = isFeatured ? `
        <div class="oai-card-left">
          <div class="oai-featured-kicker">LEAD SPECIMEN · FIG. ${p.id}</div>
          <div class="oai-card-title-row">
            <h3 class="oai-card-title">${p.title}</h3>
            <span class="oai-card-zh">${p.titleZh}</span>
          </div>
          <p class="oai-featured-desc" data-feat-id="${p.id}">${promptExcerpt}</p>
          <div class="oai-card-whisper">${p.curve} · ${p.duration}</div>
        </div>
        <span class="oai-card-cue">${state.lang === 'zh' ? '在工坊中检视 →' : 'Inspect in Studio →'}</span>
      ` : `
        <div class="oai-card-left">
          <div class="oai-card-title-row">
            <span class="oai-card-id">${p.id}</span>
            <h3 class="oai-card-title">${p.title}</h3>
            <span class="oai-card-zh">${p.titleZh}</span>
          </div>
          <div class="oai-card-whisper">${p.curve} · ${p.duration}</div>
        </div>
        <span class="oai-card-cue">${state.lang === 'zh' ? '检视 ↑' : 'Inspect ↑'}</span>
      `;

      card.appendChild(mat);
      card.appendChild(meta);

      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-interactive="true"]')) {
          if (p.id === '8.1') foley.playToggle(true);
          else if (p.id === '8.3') foley.playKeycap();
          else if (p.id === '8.4') foley.playTick(1600);
          return;
        }
        foley.playTick(1340);
        selectStudioStudy(p.id, { scrollToStudio: true });
      });

      grid.appendChild(card);
      galleryCleanups.push(scheduler.mount(p.id, stage, { alwaysActive: false, mode: 'after', lockedMode: false }));

      const hint = INTERACTIVE_HINTS[p.id];
      if (hint) {
        const badge = document.createElement('div');
        badge.className = 'oai-play-badge';
        badge.innerHTML = `<span class="blue-dot"></span><span>${hint}</span>`;
        stage.appendChild(badge);
      }
    });

    sec.appendChild(grid);
    frag.appendChild(sec);
  });

  host.appendChild(frag);
  updateBundleButton();
}

/* ================= Full Bilingual Chrome Sync & Skill Modal ================= */
function syncLangUI() {
  const isZh = state.lang === 'zh';
  document.body.classList.toggle('lang-zh', isZh);
  syncURL();

  document.getElementById('rail-lang').textContent = isZh ? '中文 / EN' : 'EN / 中文';
  document.getElementById('mob-lang').textContent = isZh ? '中文' : 'EN / 中文';
  document.getElementById('spec-lang-btn').textContent = isZh ? '中文' : 'EN / 中文';

  document.getElementById('rail-skill').textContent = isZh ? '安装 Skill' : 'Install Skill';
  document.getElementById('mob-skill').textContent = isZh ? '安装 Skill' : 'Install Skill';
  document.getElementById('nav-studio-txt').textContent = isZh ? '实时工坊' : 'Live Studio';
  document.getElementById('nav-pg-txt').textContent = isZh ? '整机试玩台' : 'Playground';
  document.getElementById('nav-wall-txt').textContent = isZh ? '6×6 标本矩阵' : '6×6 Matrix';
  document.getElementById('nav-all-txt').textContent = isZh ? '全部标本' : 'All Specimens';
  document.getElementById('wall-title-txt').textContent = isZh ? 'Continuity● · 6×6 标本矩阵' : 'Continuity● · 6×6 Specimen Matrix';
  document.getElementById('wall-sub-txt').textContent = isZh ? '36 / 56 实时 60fps · 黑丝绒暗房景深 · 点击任意格子 FLIP 飞入工坊' : '36 / 56 live 60fps · Black velvet darkroom · Click any tile to FLIP into Studio';
  document.getElementById('wall-skill-btn').textContent = isZh ? '安装 Skill' : 'Install Skill';
  document.getElementById('wall-close-btn').textContent = isZh ? '进入实验室 ↓' : 'Enter Studio ↓';
  const backBtnTxt = document.getElementById('studio-back-matrix-txt');
  if (backBtnTxt) backBtnTxt.textContent = isZh ? '6×6 矩阵' : '6×6 Matrix';
  const wallInp = document.getElementById('wall-search-input');
  if (wallInp) {
    wallInp.placeholder = isZh
      ? '搜索 36 组标本（如 液态玻璃 / Diff / 思维链 / Nothing / 弹簧）…'
      : 'Search 36 specimens (e.g. liquid glass, Diff, Nothing, orb)...';
  }
  WALL_ISLAND_FILTERS.forEach((f) => {
    const el = document.querySelector(`[data-wall-cat-lbl="${f.key}"]`);
    if (el) el.textContent = isZh ? f.labelZh : f.label;
  });
  // Live-update tile labels if Matrix is currently open
  document.querySelectorAll('.wall-tile[data-wall-id]').forEach((tile) => {
    const p = PATTERNS.find((x) => x.id === tile.dataset.wallId);
    const nameEl = tile.querySelector('.wall-tile-name');
    if (p && nameEl) nameEl.textContent = isZh && p.titleZh ? p.titleZh : p.title;
  });
  document.getElementById('lbl-explore').textContent = isZh ? '探索' : 'Explore';
  document.getElementById('lbl-editions').textContent = isZh ? '九大章节' : 'Editions';
  document.getElementById('sound-lbl').textContent = isZh ? (state.soundOn ? '拟音开' : '拟音关') : (state.soundOn ? 'Sound On' : 'Sound');
  document.getElementById('share-btn-txt').textContent = isZh ? '分享链接' : 'Share';
  document.getElementById('recipe-lbl').textContent = isZh ? '核心代码与实时曲线' : 'Core Recipe & Motion Curve';
  document.getElementById('spec-copy-code').textContent = isZh ? '复制代码' : 'Copy Code';
  document.getElementById('eyebrow-txt').textContent = isZh ? '交互连续性研究年鉴 · EDITIONS 01–09 · 56 项原生 60FPS 标本' : 'MONOGRAPH NO. 01–09 · 56 LIVE SPECIMENS · 60FPS NATIVE';
  const fCopy = document.getElementById('sig-footer-copy');
  if (fCopy) {
    fCopy.textContent = isZh
      ? '56 项原生纯代码 60fps 界面连续性研究标本——涵盖 WebGL2 光学、弹簧物理与 AI 智能体交互，零录屏。'
      : 'Fifty-six live studies in interface continuity—native WebGL2, Canvas 2D, SVG, and FLIP physics. Zero prerecorded video.';
  }
  const fMat = document.getElementById('footer-matrix-btn');
  if (fMat) fMat.textContent = isZh ? '← 返回 6×6 标本矩阵' : '← 6×6 Matrix';
  const fSk = document.getElementById('footer-skill-btn');
  if (fSk) fSk.textContent = isZh ? '安装 SKILL.md' : 'Install SKILL.md';
  const fTop = document.getElementById('footer-top-btn');
  if (fTop) fTop.textContent = isZh ? '回到顶部 ↑' : 'Top ↑';

  // Mode pills bilingual sync
  const modeLabels = {
    after: isZh ? 'Continuity' : 'Continuity',
    before: isZh ? '普通 AI' : 'Default AI',
    compare: isZh ? '双屏对照' : 'Compare',
  };
  document.querySelectorAll('[data-studio-mode]').forEach((btn) => {
    btn.textContent = modeLabels[btn.dataset.studioMode] || btn.textContent;
  });

  // Left rail edition labels
  document.querySelectorAll('[data-ed-short]').forEach((el) => {
    const m = editionMeta(el.dataset.edShort);
    el.textContent = isZh ? m.shortZh : m.short;
  });

  // Anchor quick-jump chips
  ANCHOR_PICKS.forEach((pick) => {
    const el = document.querySelector(`[data-pick-lbl="${pick.id}"]`);
    if (el) el.textContent = isZh ? pick.labelZh : pick.label;
  });

  // Scenario filter pills
  SCENARIO_FILTERS.forEach((f) => {
    const el = document.querySelector(`[data-filter-lbl="${f.key}"]`);
    if (el) el.textContent = isZh ? f.labelZh : f.label;
  });
  updateBundleButton();

  document.querySelectorAll('.lang-tab[data-lang]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === state.lang);
  });
  document.querySelectorAll('.oai-chapter-thesis[data-chapter]').forEach((el) => {
    const ch = CHAPTERS.find((c) => c.id === el.dataset.chapter);
    if (ch) el.textContent = isZh ? ch.thesisZh : ch.thesis;
  });
  document.querySelectorAll('.oai-card-cue').forEach((el) => {
    const isFeat = el.closest('.oai-card')?.classList.contains('is-featured');
    el.textContent = isFeat ? (isZh ? '在工坊中检视 →' : 'Inspect in Studio →') : (isZh ? '检视 ↑' : 'Inspect ↑');
  });
  document.querySelectorAll('.oai-featured-desc[data-feat-id]').forEach((el) => {
    const p = PATTERNS.find((x) => x.id === el.dataset.featId);
    if (p) el.textContent = isZh ? p.promptZh : p.promptEn;
  });

  const p = PATTERNS.find((x) => x.id === state.activeId);
  if (p) {
    const ch = CHAPTERS.find((c) => c.id === p.edition);
    document.getElementById('studio-badge-txt').textContent = `${p.id} · ${ch ? (isZh ? ch.titleZh : ch.title) : p.edition}`;
    document.getElementById('spec-title-lbl').textContent = `${isZh ? 'AI 提示词' : 'AI Prompt'} · ${p.id} ${p.title}`;
    document.getElementById('spec-prompt').textContent = isZh ? p.promptZh : p.promptEn;
    document.getElementById('spec-copy-prompt').textContent = isZh ? '复制提示词 (中文)' : 'Copy Prompt (EN)';
    document.getElementById('studio-bottom-title').textContent = `${p.id} ${p.title}${isZh && p.titleZh ? ` · ${p.titleZh}` : ''}`;
    if (state.studioMode === 'compare') mountStudioStage(p, { animateSettle: false });
  }
  if (playgroundCtrl) playgroundCtrl.syncLang();
  if (state.skillOpen) renderSkillModalBody();
  requestAnimationFrame(() => refreshAllSharedPills({ immediate: true }));
}

function initSharedPills() {
  sharedPills.studioMode = attachSharedPill(document.getElementById('studio-mode-group'), {
    itemSelector: '.mode-pill[data-studio-mode]',
    pillClass: 'shared-spring-pill',
  });
  sharedPills.filterPack = attachSharedPill(document.querySelector('.filter-pills'), {
    itemSelector: '.filter-pill[data-filter-key]',
    pillClass: 'shared-spring-pill',
  });
  sharedPills.skillTab = attachSharedPill(document.getElementById('skill-tab-group'), {
    itemSelector: '.skill-tab',
    pillClass: 'shared-spring-pill',
  });
  sharedPills.skillLang = attachSharedPill(document.getElementById('skill-lang-group'), {
    itemSelector: '.lang-tab',
    pillClass: 'shared-spring-pill',
  });
  sharedPills.islandCat = attachSharedPill(document.getElementById('wall-island-tabs'), {
    itemSelector: '.wall-island-tab',
    pillClass: 'shared-spring-pill',
  });
  sharedPills.railExplore = attachSharedPill(document.getElementById('rail-group-explore'), {
    itemSelector: '.rail-link',
    axis: 'y',
    pillClass: 'shared-spring-pill',
  });
  sharedPills.railEditions = attachSharedPill(document.getElementById('rail-group-editions'), {
    itemSelector: '.rail-link',
    axis: 'y',
    pillClass: 'shared-spring-pill',
  });
}

function refreshAllSharedPills(opts = {}) {
  Object.values(sharedPills).forEach((ctrl) => ctrl?.update?.(opts));
}

function openSkillModal(triggerEl = null) {
  foley.playTick(1460);
  state.skillOpen = true;
  renderSkillModalBody();
  const bd = document.getElementById('skill-backdrop');
  const shell = bd?.querySelector('.skill-shell');
  setModalAnchorFromEvent(shell, triggerEl);
  bd.classList.add('open');
  bd.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => {
    sharedPills.skillTab?.update({ immediate: true });
    sharedPills.skillLang?.update({ immediate: true });
  });
}

function closeSkillModal() {
  if (!state.skillOpen) return;
  state.skillOpen = false;
  const bd = document.getElementById('skill-backdrop');
  bd.classList.remove('open');
  bd.setAttribute('aria-hidden', 'true');
  const wallOpen = document.getElementById('wall-overlay')?.classList.contains('open');
  if (!wallOpen) document.body.style.overflow = '';
}

/* ================= 6×6 Specimen Matrix — Pure #000000 + Luminous Particle Field ================= */
const WALL_36_IDS = [
  '9.1', '5.1', '5.3', '2.1', '8.1', '1.1',
  '9.2', '9.3', '9.4', '9.5', '9.6', '8.2',
  '1.4', '1.7', '2.4', '3.3', '3.4', '8.3',
  '1.2', '1.3', '1.5', '1.6', '2.2', '2.3',
  '2.5', '2.6', '3.1', '3.2', '3.5', '3.6',
  '4.1', '4.2', '6.1', '6.4', '7.1', '8.4',
];

function applyWallFilter({ animateFlip = true } = {}) {
  const grid = document.getElementById('wall-grid');
  if (!grid) return;
  const filterDef = WALL_ISLAND_FILTERS.find((f) => f.key === state.wallCategory) || WALL_ISLAND_FILTERS[0];
  const allowedIds = filterDef.ids ? new Set(filterDef.ids) : null;
  const q = state.wallQuery.trim().toLowerCase();

  let matched = 0;
  const mutate = () => {
    grid.querySelectorAll('.wall-tile').forEach((tile) => {
      const id = tile.dataset.wallId;
      const p = PATTERNS.find((x) => x.id === id);
      let ok = !allowedIds || allowedIds.has(id);
      if (ok && q && p) {
        const hay = `${p.id} ${p.title} ${p.titleZh || ''} ${p.edition} ${p.promptEn || ''} ${p.promptZh || ''}`.toLowerCase();
        ok = hay.includes(q);
      }
      tile.classList.toggle('is-filtered-out', !ok);
      if (ok) matched++;
    });
  };

  if (animateFlip) runFlipGridReflow(grid, mutate);
  else mutate();

  const countEl = document.getElementById('wall-search-count');
  if (countEl) countEl.textContent = `${matched} / ${WALL_36_IDS.length}`;

  if (wallParticlesCtrl) {
    wallParticlesCtrl.pulseAt(window.innerWidth * 0.5, window.innerHeight - 64, Math.random());
  }
}

function setWallSearchMode(active) {
  const island = document.getElementById('wall-island');
  const inp = document.getElementById('wall-search-input');
  if (!island) return;
  state.wallSearching = Boolean(active);
  island.classList.toggle('is-searching', state.wallSearching);
  if (state.wallSearching) {
    if (inp) setTimeout(() => { inp.focus(); inp.select(); }, 90);
  } else {
    if (state.wallQuery) {
      state.wallQuery = '';
      if (inp) inp.value = '';
      applyWallFilter({ animateFlip: true });
    }
    requestAnimationFrame(() => sharedPills.islandCat?.update({ immediate: true }));
  }
}

function openExhibitionWall({ silent = false, instant = false } = {}) {
  if (!silent) foley.playChime();
  clearTimeout(wallCloseTimer);
  const overlay = document.getElementById('wall-overlay');
  const grid = document.getElementById('wall-grid');
  const canvas = document.getElementById('wall-particles');
  if (!overlay || !grid) return;

  wallCleanups.forEach((fn) => fn());
  wallCleanups = [];
  if (wallParticlesCtrl) {
    wallParticlesCtrl.destroy();
    wallParticlesCtrl = null;
  }
  grid.innerHTML = '';

  const frag = document.createDocumentFragment();
  const tiles = [];

  WALL_36_IDS.forEach((id, idx) => {
    const p = PATTERNS.find((x) => x.id === id);
    if (!p) return;
    const tile = document.createElement('div');
    tile.className = 'wall-tile';
    tile.dataset.wallId = p.id;
    const row = Math.floor(idx / 6);
    const col = idx % 6;
    tile.style.setProperty('--tile-delay', `${(row + col) * 24}ms`);

    const stage = document.createElement('div');
    stage.className = `wall-tile-stage ${p.theme === 'dark' ? 'theme-dark' : 'theme-white'}`;

    const foot = document.createElement('div');
    foot.className = 'wall-tile-foot';
    foot.innerHTML = `
      <span class="wall-tile-name">${state.lang === 'zh' && p.titleZh ? p.titleZh : p.title}</span>
      <span class="wall-tile-id">${p.id}</span>
    `;

    tile.appendChild(stage);
    tile.appendChild(foot);
    tile.addEventListener('click', () => {
      foley.playTick(1460);
      flyTileToStudio({
        tileEl: tile,
        pattern: p,
        isZh: state.lang === 'zh',
        onMountTarget: () => selectStudioStudy(p.id, { scrollToStudio: false, animateSettle: false }),
        onDismissOverlay: () => closeExhibitionWall({ depthRecede: true }),
      });
    });

    frag.appendChild(tile);
    tiles.push(tile);
    wallCleanups.push(scheduler.mount(p.id, stage, { alwaysActive: true, mode: 'after', lockedMode: true }));
  });

  grid.appendChild(frag);
  overlay.classList.remove('depth-receding');
  overlay.classList.toggle('instant-open', instant);
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  // Boot the 60fps pure-black luminous particle field
  wallParticlesCtrl = mountWallParticles(canvas, overlay);
  applyWallFilter({ animateFlip: false });
  requestAnimationFrame(() => sharedPills.islandCat?.update({ immediate: true }));

  // Sweep prismatic rim spotlight across 3 visible live tiles and emit a matching luminous ripple
  let cursor = 0;
  const sweep = () => {
    const visible = tiles.filter((t) => !t.classList.contains('is-filtered-out'));
    tiles.forEach((t) => t.classList.remove('aurora-lit'));
    if (visible.length) {
      const lead = visible[cursor % visible.length];
      lead.classList.add('aurora-lit');
      if (visible.length > 7) visible[(cursor + 7) % visible.length].classList.add('aurora-lit');
      if (visible.length > 19) visible[(cursor + 19) % visible.length].classList.add('aurora-lit');
      if (wallParticlesCtrl) {
        const r = lead.getBoundingClientRect();
        if (r.width > 0 && r.top >= -40 && r.bottom <= window.innerHeight + 40) {
          wallParticlesCtrl.pulseAt(r.left + r.width * 0.5, r.top + r.height * 0.5, (cursor * 0.13) % 1);
        }
      }
      cursor = (cursor + 1) % visible.length;
    }
  };
  sweep();
  clearInterval(wallAuroraTimer);
  wallAuroraTimer = setInterval(sweep, 1600);
}

function closeExhibitionWall({ depthRecede = false } = {}) {
  const overlay = document.getElementById('wall-overlay');
  if (!overlay || !overlay.classList.contains('open')) return;
  overlay.classList.remove('instant-open');
  if (depthRecede) overlay.classList.add('depth-receding');
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  clearInterval(wallAuroraTimer);
  setWallSearchMode(false);

  const teardown = () => {
    overlay.classList.remove('depth-receding');
    if (wallParticlesCtrl) {
      wallParticlesCtrl.destroy();
      wallParticlesCtrl = null;
    }
    wallCleanups.forEach((fn) => fn());
    wallCleanups = [];
    const grid = document.getElementById('wall-grid');
    if (grid) grid.innerHTML = '';
    refreshAllSharedPills({ immediate: true });
  };

  clearTimeout(wallCloseTimer);
  if (depthRecede) wallCloseTimer = setTimeout(teardown, 300);
  else teardown();
}

function renderSkillModalBody() {
  const body = document.getElementById('skill-body');
  document.querySelectorAll('.skill-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.skillTab === state.skillTab);
  });

  if (state.skillTab === 'download') {
    const md = buildSkillMarkdown(state.lang);
    const kb = (new Blob([md]).size / 1024).toFixed(1);
    body.innerHTML = `
      <div style="padding:14px;border-radius:14px;border:1px solid var(--border);background:var(--surface);display:flex;justify-content:space-between;align-items:center;gap:12px">
        <div>
          <div style="font-family:var(--font-mono);font-size:12.5px;font-weight:500">ui-continuity-craft/${state.lang === 'zh' ? 'SKILL.zh-CN.md' : 'SKILL.md'}</div>
          <div style="font-size:12px;color:var(--ink-muted);margin-top:2px">56 production continuity specs · ${kb} KB</div>
        </div>
        <button class="oai-btn" id="skill-copy-md" type="button">Copy File</button>
      </div>
      <pre class="spec-code-pre" style="max-height:240px;overflow-y:auto"></pre>
    `;
    body.querySelector('pre').textContent = md.slice(0, 1350) + '\n\n... (all 56 patterns included)';
    body.querySelector('#skill-copy-md').addEventListener('click', () => copyText(md, 'SKILL.md'));
  } else if (state.skillTab === 'cli') {
    const targets = [
      { key: 'antigravity', label: 'Agent Skills CLI & Google Antigravity' },
      { key: 'claude', label: 'Claude Code (.claude/skills)' },
      { key: 'cursor', label: 'Cursor Rules (.cursor/rules)' },
    ];
    body.innerHTML = targets.map((t) => `
      <div class="cli-block">
        <div class="cli-hdr"><span>${t.label}</span><button class="cli-copy" data-cli="${t.key}" type="button">Copy</button></div>
        <pre class="cli-pre">${CLI_SNIPPETS[t.key]}</pre>
      </div>
    `).join('');
    body.querySelectorAll('.cli-copy').forEach((b) => b.addEventListener('click', () => copyText(CLI_SNIPPETS[b.dataset.cli], `${b.dataset.cli} command`)));
  } else {
    body.innerHTML = `<div style="padding:14px;border-radius:14px;border:1px solid var(--border);background:var(--surface);font-size:13px;line-height:1.6;max-height:300px;overflow-y:auto;white-space:pre-wrap"></div>`;
    body.querySelector('div').textContent = buildFullSkillPrompt(state.lang);
  }
}

function bindEvents(scrubberCtrl) {
  const toggleLang = () => {
    foley.playTick(1360);
    state.lang = state.lang === 'en' ? 'zh' : 'en';
    syncLangUI();
  };
  document.getElementById('rail-lang').addEventListener('click', toggleLang);
  document.getElementById('mob-lang').addEventListener('click', toggleLang);
  document.getElementById('spec-lang-btn').addEventListener('click', toggleLang);

  // Sound Toggle
  const soundBtn = document.getElementById('rail-sound');
  soundBtn.addEventListener('click', () => {
    state.soundOn = !state.soundOn;
    soundBtn.classList.toggle('sound-on', state.soundOn);
    foley.setEnabled(state.soundOn);
    document.getElementById('sound-lbl').textContent = state.lang === 'zh'
      ? (state.soundOn ? '拟音开' : '拟音关')
      : (state.soundOn ? 'Sound On' : 'Sound');
    showToast(state.lang === 'zh'
      ? (state.soundOn ? '已开启精密硬件微拟音' : '已静音')
      : (state.soundOn ? 'Tactile hardware foley enabled' : 'Sound muted'));
  });

  // Share Deep Link
  document.getElementById('studio-share-btn').addEventListener('click', () => {
    syncURL();
    copyText(window.location.href, state.lang === 'zh' ? `${state.activeId} 直达链接` : `link to ${state.activeId}`);
  });

  // Specimen Matrix 6x6 open/close + opening header shortcuts + Dynamic Island + Footer
  document.getElementById('open-wall-btn').addEventListener('click', () => openExhibitionWall());
  document.getElementById('studio-back-matrix')?.addEventListener('click', () => openExhibitionWall());
  document.getElementById('footer-matrix-btn')?.addEventListener('click', () => openExhibitionWall());
  document.getElementById('footer-skill-btn')?.addEventListener('click', (e) => openSkillModal(e.currentTarget));
  document.getElementById('wall-close-btn').addEventListener('click', () => {
    foley.playTick(1320);
    closeExhibitionWall();
  });
  document.getElementById('wall-lang-btn').addEventListener('click', toggleLang);
  document.getElementById('wall-skill-btn').addEventListener('click', (e) => {
    openSkillModal(e.currentTarget);
  });

  // 2.1 Matrix Dynamic Island category tabs (FLIP Grid Reflow + 1.7 Shared Spring Pill)
  document.querySelectorAll('.wall-island-tab[data-wall-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      foley.playTick(1380);
      state.wallCategory = btn.dataset.wallCat;
      document.querySelectorAll('.wall-island-tab').forEach((b) => {
        b.classList.toggle('active', b.dataset.wallCat === state.wallCategory);
      });
      sharedPills.islandCat?.update();
      applyWallFilter({ animateFlip: true });
    });
  });

  // 2.1 Matrix Dynamic Island fluid search expansion
  document.getElementById('wall-search-trigger')?.addEventListener('click', () => {
    foley.playTick(1440);
    setWallSearchMode(true);
  });
  document.getElementById('wall-search-close')?.addEventListener('click', () => {
    foley.playTick(1220);
    setWallSearchMode(false);
  });
  document.getElementById('wall-search-input')?.addEventListener('input', (e) => {
    state.wallQuery = e.target.value || '';
    applyWallFilter({ animateFlip: true });
  });

  // Skill Modal (1.6 Origin-Anchored Elastic Launch)
  document.getElementById('rail-skill').addEventListener('click', (e) => openSkillModal(e.currentTarget));
  document.getElementById('mob-skill').addEventListener('click', (e) => openSkillModal(e.currentTarget));
  document.getElementById('skill-close').addEventListener('click', closeSkillModal);
  document.getElementById('skill-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'skill-backdrop') closeSkillModal();
  });
  document.getElementById('skill-download-btn').addEventListener('click', downloadSkillFile);
  document.getElementById('skill-copy-all').addEventListener('click', () => {
    copyText(buildFullSkillPrompt(state.lang), `all 56 prompts (${state.lang.toUpperCase()})`);
  });
  document.querySelectorAll('.skill-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      foley.playTick(1300);
      state.skillTab = btn.dataset.skillTab;
      renderSkillModalBody();
      sharedPills.skillTab?.update();
    });
  });
  document.querySelectorAll('.lang-tab[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      foley.playTick(1360);
      state.lang = btn.dataset.lang;
      syncLangUI();
      sharedPills.skillLang?.update();
    });
  });

  // Curated chromatic quick-jump anchor pills
  document.querySelectorAll('.anchor-chip[data-pick-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      foley.playTick(1400);
      selectStudioStudy(btn.dataset.pickId);
    });
  });

  // Curated scenario filter pills + bundle copy (with 1.7 Shared Spring Pill)
  document.querySelectorAll('.filter-pill[data-filter-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      foley.playTick(1280);
      state.filterKey = btn.dataset.filterKey;
      syncURL();
      renderChapters();
      sharedPills.filterPack?.update();
    });
  });
  document.getElementById('copy-bundle-btn').addEventListener('click', () => {
    const f = SCENARIO_FILTERS.find((x) => x.key === state.filterKey);
    if (!f || !f.ids) return;
    copyText(buildScenarioBundlePrompt(f), state.lang === 'zh' ? f.labelZh : f.label);
  });

  // Studio playback controls (with 1.7 Shared Spring Pill)
  document.querySelectorAll('[data-studio-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      foley.playTick(1440);
      state.studioMode = btn.dataset.studioMode;
      syncURL();
      const p = PATTERNS.find((x) => x.id === state.activeId);
      if (p) mountStudioStage(p, { animateSettle: true });
      sharedPills.studioMode?.update();
    });
  });

  document.getElementById('studio-slowmo').addEventListener('click', () => {
    foley.playTick(1120);
    state.slowMo = !state.slowMo;
    document.getElementById('studio-slowmo').classList.toggle('active', state.slowMo);
    scheduler.setSlowMo(state.slowMo);
  });

  const stepStudy = (delta) => {
    foley.playTick(delta > 0 ? 1420 : 1220);
    const idx = PATTERNS.findIndex((p) => p.id === state.activeId);
    const next = PATTERNS[(idx + delta + PATTERNS.length) % PATTERNS.length];
    selectStudioStudy(next.id);
  };
  document.getElementById('studio-prev').addEventListener('click', () => stepStudy(-1));
  document.getElementById('studio-next').addEventListener('click', () => stepStudy(1));

  document.getElementById('spec-copy-prompt').addEventListener('click', () => {
    const p = PATTERNS.find((x) => x.id === state.activeId);
    if (p) copyText(state.lang === 'zh' ? p.promptZh : p.promptEn, `${p.id} Prompt`);
  });
  document.getElementById('spec-copy-code').addEventListener('click', () => {
    const p = PATTERNS.find((x) => x.id === state.activeId);
    if (p) copyText(p.code, `${p.id} Core Recipe`);
  });

  // Scroll-active left-rail highlighting + ambient side-wash hue drift
  window.addEventListener('scroll', () => {
    const chEls = CHAPTERS.map((c) => document.getElementById(`chapter-${c.id}`)).filter(Boolean);
    const pgEl = document.getElementById('playground');
    let activeCh = null;
    for (const el of chEls) {
      if (el.getBoundingClientRect().top <= 170) activeCh = el.id.replace('chapter-', '');
    }
    const pgActive = !activeCh && pgEl && pgEl.getBoundingClientRect().top <= 240;
    document.querySelectorAll('[data-rail-ch]').forEach((a) => {
      a.classList.toggle('active', a.dataset.railCh === activeCh);
    });
    document.querySelector('[data-rail="playground"]')?.classList.toggle('active', Boolean(pgActive));
    document.querySelector('[data-rail="studio"]')?.classList.toggle('active', !activeCh && !pgActive);

    const activePattern = PATTERNS.find((x) => x.id === state.activeId);
    const hueEdition = activeCh || (activePattern ? activePattern.edition : '5.0');
    document.documentElement.style.setProperty('--ambient-hue', editionMeta(hueEdition).ambient);
    sharedPills.railExplore?.update();
    sharedPills.railEditions?.update();
  }, { passive: true });

  // Global Keyboard-First Studio & Matrix Shortcuts (⌘K, Space, C, ←/→, Esc)
  window.addEventListener('keydown', (e) => {
    const wallOpen = document.getElementById('wall-overlay')?.classList.contains('open');
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (wallOpen) {
        setWallSearchMode(true);
      } else {
        const inp = document.getElementById('study-search');
        if (inp) { inp.focus(); inp.select(); }
      }
      return;
    }
    if (e.key === 'Escape') {
      if (state.skillOpen) {
        closeSkillModal();
        return;
      }
      if (wallOpen && state.wallSearching) {
        setWallSearchMode(false);
        return;
      }
      closeExhibitionWall();
      return;
    }
    if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
    if (e.key === '/') {
      e.preventDefault();
      if (wallOpen) setWallSearchMode(true);
      else document.getElementById('study-search')?.focus();
    } else if (e.key === ' ') {
      e.preventDefault();
      scrubberCtrl.togglePause();
    } else if (e.key.toLowerCase() === 'c') {
      state.studioMode = state.studioMode === 'compare' ? 'after' : 'compare';
      syncURL();
      const p = PATTERNS.find((x) => x.id === state.activeId);
      if (p) mountStudioStage(p, { animateSettle: true });
      sharedPills.studioMode?.update();
      foley.playTick(1460);
    } else if (e.key === 'ArrowRight') {
      stepStudy(1);
    } else if (e.key === 'ArrowLeft') {
      stepStudy(-1);
    }
  });
}

function boot() {
  initMaterialTextures();
  const hasDeepLinkStudy = new URLSearchParams(window.location.search).has('study');
  hydrateFromURL();
  renderShell();
  playgroundCtrl = mountLivePlayground(document.getElementById('playground'), { getLang: () => state.lang });
  renderChapters();
  initEmotiveOrb();
  initSearch();
  const scrubberCtrl = initScrubber();
  initSharedPills();
  bindEvents(scrubberCtrl);
  selectStudioStudy(state.activeId, { animateSettle: false, updateURL: hasDeepLinkStudy });
  // Default landing experience: open straight into the Pure-Black Luminous-Particle 6×6 Specimen Matrix
  if (!hasDeepLinkStudy) {
    openExhibitionWall({ silent: true, instant: true });
  }
  syncLangUI();
}

boot();
