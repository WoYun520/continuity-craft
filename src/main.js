import './styles/main.css';
import { CHAPTERS, PATTERNS, buildFullSkillPrompt, buildSkillMarkdown, CLI_SNIPPETS } from './data/catalog.js';
import { INTERACTIVE_HINTS, easeApple, easeSpring, openHoldClose } from './demos/math.js';
import { DemoScheduler, LOOP_DURATION, quantizeBeforeTime } from './demos/registry.js';
import { foley } from './audio/foley.js';
import { mountLivePlayground } from './playground/live-playground.js';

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

const state = {
  activeId: '5.1',
  lang: 'en',          // 'en' | 'zh'
  studioMode: 'after', // 'after' | 'before' | 'compare'
  filterKey: 'all',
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
let playgroundCtrl = null;
let toastTimer = null;
let searchHighlightIdx = -1;

function editionMeta(ed) {
  return EDITION_META[ed] || EDITION_META['5.0'];
}

function applyActiveEditionTheme(ed, { updateAmbient = true } = {}) {
  const m = editionMeta(ed);
  const root = document.documentElement;
  root.style.setProperty('--active-accent', m.color);
  root.style.setProperty('--active-wash', m.wash);
  root.style.setProperty('--active-glow', m.glow);
  if (updateAmbient) root.style.setProperty('--ambient-hue', m.ambient);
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
    const params = new URLSearchParams();
    params.set('study', state.activeId);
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
      <!-- Fixed Serene Left Navigation Rail with 8-Edition Pigment Dots -->
      <aside class="left-rail" aria-label="Archive navigation">
        <div>
          <a class="rail-brand" href="#top" id="brand-home">
            <span class="rail-orb"></span>
            <span>Continuity</span>
          </a>

          <nav class="rail-nav-group">
            <div class="rail-section-lbl" id="lbl-explore">Explore</div>
            <a class="rail-link active" href="#studio" data-rail="studio">
              <span class="rail-link-l">
                <span class="rail-dot" style="--dot:var(--active-accent)"></span>
                <span id="nav-studio-txt">Live Studio</span>
              </span>
              <span class="rail-num">60fps</span>
            </a>
            <a class="rail-link" href="#playground" data-rail="playground" style="--dot:#10B981;--dot-wash:rgba(16,185,129,0.09)">
              <span class="rail-link-l">
                <span class="rail-dot"></span>
                <span id="nav-pg-txt">Playground</span>
              </span>
              <span class="rail-num">APP</span>
            </a>
            <button class="rail-link" id="open-wall-btn" type="button" style="--dot:#2563EB;--dot-wash:rgba(37,99,235,0.09)">
              <span class="rail-link-l">
                <span class="rail-dot"></span>
                <span id="nav-wall-txt">6×6 Matrix</span>
              </span>
              <span class="rail-num">36</span>
            </button>
            <a class="rail-link" href="#chapters" data-rail="all">
              <span class="rail-link-l">
                <span class="rail-dot" style="--dot:#0D0D0F"></span>
                <span id="nav-all-txt">All Specimens</span>
              </span>
              <span class="rail-num">56</span>
            </a>
          </nav>

          <nav class="rail-nav-group">
            <div class="rail-section-lbl" id="lbl-editions">Editions</div>
            ${CHAPTERS.map((ch) => {
              const m = editionMeta(ch.id);
              return `
              <a class="rail-link" href="#chapter-${ch.id}" data-rail-ch="${ch.id}" style="--dot:${m.color};--dot-wash:${m.wash}">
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

      <!-- Main Open Porcelain Canvas with Multi-Layer Architectural Optical Background -->
      <main class="oai-canvas">
        <div class="bg-dot-matrix" aria-hidden="true"></div>
        <div class="bg-ambient-wash" aria-hidden="true"></div>
        <div class="hero-aurora" aria-hidden="true">
          <div class="hero-aurora-mesh"></div>
          <svg class="hero-optical-arcs" viewBox="0 0 540 440" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="430" cy="70" r="140" stroke="rgba(13,13,15,0.065)" stroke-width="1"/>
            <circle cx="430" cy="70" r="230" stroke="rgba(13,13,15,0.05)" stroke-width="1" stroke-dasharray="3 6"/>
            <circle cx="430" cy="70" r="325" stroke="rgba(13,13,15,0.04)" stroke-width="1"/>
            <line x1="180" y1="70" x2="540" y2="70" stroke="rgba(13,13,15,0.04)" stroke-width="1"/>
            <line x1="430" y1="0" x2="430" y2="330" stroke="rgba(13,13,15,0.04)" stroke-width="1"/>
            <circle cx="290" cy="70" r="3.5" fill="rgba(2,132,199,0.28)"/>
            <circle cx="430" cy="210" r="3" fill="rgba(234,88,12,0.26)"/>
          </svg>
        </div>

        <div class="oai-inner">
          <!-- Calm OpenAI Editorial Opening -->
          <section class="calm-opening">
            <div class="opening-eyebrow">
              <span class="eyebrow-spectrum" aria-hidden="true">
                <i style="background:#2563EB"></i>
                <i style="background:#7C3AED"></i>
                <i style="background:#EA580C"></i>
                <i style="background:#059669"></i>
                <i style="background:#DC2626"></i>
              </span>
              <span id="eyebrow-txt">Interactive Motion Laboratory · Editions 1.0–9.0</span>
            </div>

            <h1 class="opening-headline">
              <span>Motion that feels</span>
              <span class="emotive-point-inline" id="emotive-orb" title="Click for a surprise study"></span>
              <span>inevitable.</span>
            </h1>

            <p class="opening-sub">
              Fifty-six live interface continuity specimens—including AI Agent native UI—built in native WebGL2, Canvas, SVG, and CSS.
              Compare Default AI against Continuity● side-by-side, scrub frame-by-frame, and copy production prompts.
            </p>
            <p class="opening-sub-zh">
              56 项原生纯代码 60fps 交互连续性标本（含最新 AI Agent 液态球 / 思维链 / 生成式卡片 / 流式 Diff）——零录屏，支持双屏同频对照与逐帧搓条。
            </p>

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

            <!-- Curated Chromatic Quick-Jump Study Pills -->
            <div class="anchor-pills-row" id="anchor-pills" role="group" aria-label="Featured studies">
              ${ANCHOR_PICKS.map((pick) => {
                const p = PATTERNS.find((x) => x.id === pick.id);
                const m = editionMeta(p ? p.edition : '5.0');
                return `
                  <button
                    class="anchor-chip${pick.id === state.activeId ? ' active' : ''}"
                    data-pick-id="${pick.id}"
                    style="--chip-accent:${m.color};--chip-wash:${m.wash}"
                    type="button"
                  >
                    <span class="anchor-chip-dot"></span>
                    <span data-pick-lbl="${pick.id}">${pick.label}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </section>

          <!-- Expansive Interactive Specimen Studio + Docked Frame Scrubber Transport -->
          <section class="studio-section" id="studio">
            <div class="studio-viewport-card" id="studio-card">
              <div class="studio-stage-shell">
                <div class="studio-top-bar">
                  <div class="studio-badge">
                    <span class="blue-dot"></span>
                    <span id="studio-badge-txt">5.1 · Real-Time Optics</span>
                  </div>
                  <div class="studio-mode-group" role="group" aria-label="Studio playback mode">
                    <button class="mode-pill active" data-studio-mode="after" type="button">Continuity</button>
                    <button class="mode-pill" data-studio-mode="before" type="button">Default AI</button>
                    <button class="mode-pill" data-studio-mode="compare" type="button">Compare</button>
                    <button class="mode-pill" id="studio-slowmo" type="button">0.3×</button>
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

          <!-- Calm 3-Pillar Editorial Signature Strip -->
          <section class="oai-pillars" aria-label="Studio architecture">
            <div class="pillar-item">
              <div class="pillar-icon" style="--p-color:#2563EB;--p-wash:rgba(37,99,235,0.09)">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="5.5" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="8" r="2" fill="currentColor"/></svg>
              </div>
              <div class="pillar-title">56 Live Native Engines</div>
              <p class="pillar-desc">Real-time WebGL2 shaders, Canvas 2D physics, SVG curves, and FLIP transforms running at 60fps—zero prerecorded videos.</p>
              <p class="pillar-desc-zh">全部由原生 WebGL2、Canvas、SVG 与 CSS 实时演算，60fps 真交互，拒绝任何录屏视频。</p>
            </div>

            <div class="pillar-item">
              <div class="pillar-icon" style="--p-color:#7C3AED;--p-wash:rgba(124,58,237,0.09)">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1.75" y="3" width="5.25" height="10" rx="1.6" stroke="currentColor" stroke-width="1.4"/><rect x="9" y="3" width="5.25" height="10" rx="1.6" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.4"/></svg>
              </div>
              <div class="pillar-title">Synced Compare & Scrubber</div>
              <p class="pillar-desc">Scrub Default AI's stepped teleports next to Continuity● springs frame-by-frame on one locked clock with live curves.</p>
              <p class="pillar-desc-zh">同一全局时钟双屏对照并支持逐帧时间轴搓条，配合实时物理示波器，完整构图零割裂。</p>
            </div>

            <div class="pillar-item">
              <div class="pillar-icon" style="--p-color:#059669;--p-wash:rgba(5,150,105,0.09)">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M5 4.5L2 8l3 3.5M11 4.5L14 8l-3 3.5M9.2 3.2L6.8 12.8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </div>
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

          <footer class="oai-footer">
            <span>Continuity● — 56 Live Studies in Interface Motion</span>
            <span>Native WebGL2 · Canvas 2D · SVG · CSS · Press ⌘K to search · Space to pause</span>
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
          <div class="tab-pill-group">
            <button class="tab-btn skill-tab active" data-skill-tab="download" type="button">SKILL.md</button>
            <button class="tab-btn skill-tab" data-skill-tab="cli" type="button">CLI Setup</button>
            <button class="tab-btn skill-tab" data-skill-tab="raw" type="button">Raw Prompt</button>
          </div>
          <div class="tab-pill-group">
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

    <!-- 6×6 Specimen Matrix — Sculpted Layered Optical Horizon Backdrop -->
    <div class="wall-overlay" id="wall-overlay" data-wall-mood="cobalt" aria-hidden="true" role="dialog" aria-modal="true">
      <div class="wall-backdrop" id="wall-backdrop" aria-hidden="true"></div>
      <div class="wall-bar">
        <div class="wall-bar-l">
          <span class="rail-orb"></span>
          <span class="wall-title" id="wall-title-txt">Continuity● · 6×6 Specimen Matrix</span>
          <span class="wall-sub" id="wall-sub-txt">36 live interactions · 60fps · Click any tile to inspect</span>
        </div>
        <div class="wall-bar-r">
          <div class="wall-mood-group" role="group" aria-label="Optical atmosphere">
            <button class="wall-mood-btn active" data-wall-mood-pick="cobalt" type="button">
              <span class="mood-swatch" style="background:linear-gradient(135deg,#67E8F9,#1D4ED8)"></span>
              <span data-mood-lbl="cobalt">Cobalt</span>
            </button>
            <button class="wall-mood-btn" data-wall-mood-pick="alabaster" type="button">
              <span class="mood-swatch" style="background:linear-gradient(135deg,#FDE68A,#D97757)"></span>
              <span data-mood-lbl="alabaster">Alabaster</span>
            </button>
            <button class="wall-mood-btn" data-wall-mood-pick="basalt" type="button">
              <span class="mood-swatch" style="background:linear-gradient(135deg,#D97757,#1C1917)"></span>
              <span data-mood-lbl="basalt">Basalt</span>
            </button>
          </div>
          <button class="wall-close-btn" id="wall-close-btn" type="button">✕ Close</button>
        </div>
      </div>
      <div class="wall-scroll">
        <div class="wall-grid" id="wall-grid"></div>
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

function selectStudioStudy(id, { scrollToStudio = false, animateSettle = true } = {}) {
  const pattern = PATTERNS.find((p) => p.id === id);
  if (!pattern) return;
  state.activeId = id;

  applyActiveEditionTheme(pattern.edition);
  syncURL();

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
          <div class="oai-chapter-title-row">
            <span class="oai-chapter-num">${ch.num}</span>
            <h2 class="oai-chapter-title">${ch.title}</h2>
            <span class="oai-chapter-zh">${ch.titleZh}</span>
          </div>
          <p class="oai-chapter-thesis" data-chapter="${ch.id}">${state.lang === 'zh' ? ch.thesisZh : ch.thesis}</p>
        </div>
        <div class="oai-chapter-law">
          <span class="oai-chapter-law-dot"></span>
          <span>${m.law}</span>
        </div>
      </div>
    `;

    const grid = document.createElement('div');
    grid.className = 'oai-grid';

    items.forEach((p) => {
      const card = document.createElement('article');
      card.className = `oai-card${p.id === state.activeId ? ' active' : ''}`;
      card.dataset.studyId = p.id;
      card.tabIndex = 0;

      const stage = document.createElement('div');
      stage.className = `oai-card-stage ${p.theme === 'dark' ? 'theme-dark' : 'theme-white'}`;

      const meta = document.createElement('div');
      meta.className = 'oai-card-meta';
      meta.innerHTML = `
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

      card.appendChild(stage);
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
  document.getElementById('wall-sub-txt').textContent = isZh ? '36 组真代码 60fps 同屏 · 点击任意格子进入工坊细看' : '36 live interactions · 60fps · Click any tile to inspect';
  const moodZh = { cobalt: '钴蓝光棱', alabaster: '暖白画册', basalt: '玄岩暖炭' };
  const moodEn = { cobalt: 'Cobalt', alabaster: 'Alabaster', basalt: 'Basalt' };
  document.querySelectorAll('[data-mood-lbl]').forEach((el) => {
    const k = el.dataset.moodLbl;
    el.textContent = isZh ? moodZh[k] : moodEn[k];
  });
  document.getElementById('lbl-explore').textContent = isZh ? '探索' : 'Explore';
  document.getElementById('lbl-editions').textContent = isZh ? '九大章节' : 'Editions';
  document.getElementById('sound-lbl').textContent = isZh ? (state.soundOn ? '拟音开' : '拟音关') : (state.soundOn ? 'Sound On' : 'Sound');
  document.getElementById('share-btn-txt').textContent = isZh ? '分享链接' : 'Share';
  document.getElementById('recipe-lbl').textContent = isZh ? '核心代码与实时曲线' : 'Core Recipe & Motion Curve';
  document.getElementById('spec-copy-code').textContent = isZh ? '复制代码' : 'Copy Code';
  document.getElementById('eyebrow-txt').textContent = isZh ? '交互连续性光学实验室 · Editions 1.0–9.0' : 'Interactive Motion Laboratory · Editions 1.0–9.0';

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
    el.textContent = isZh ? '检视 ↑' : 'Inspect ↑';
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
}

function openSkillModal() {
  foley.playTick(1460);
  state.skillOpen = true;
  renderSkillModalBody();
  const bd = document.getElementById('skill-backdrop');
  bd.classList.add('open');
  bd.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeSkillModal() {
  if (!state.skillOpen) return;
  state.skillOpen = false;
  const bd = document.getElementById('skill-backdrop');
  bd.classList.remove('open');
  bd.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

/* ================= 6×6 Obsidian Dawn-Aurora Exhibition Wall (36 Live Tiles) ================= */
const WALL_36_IDS = [
  '9.1', '5.1', '5.3', '2.1', '8.1', '1.1',
  '9.2', '9.3', '9.4', '9.5', '9.6', '8.2',
  '1.4', '1.7', '2.4', '3.3', '3.4', '8.3',
  '1.2', '1.3', '1.5', '1.6', '2.2', '2.3',
  '2.5', '2.6', '3.1', '3.2', '3.5', '3.6',
  '4.1', '4.2', '6.1', '6.4', '7.1', '8.4',
];

function renderWallBackdrop(mood = 'cobalt') {
  const host = document.getElementById('wall-backdrop');
  if (!host) return;
  const palettes = {
    cobalt: {
      base0: '#070D21', base1: '#0C1A48',
      s1a: '#A5F3FC', s1b: '#38BDF8', s1c: '#1D4ED8',
      s2a: '#6366F1', s2b: '#2563EB', s2c: '#0E1F5A',
      s3a: '#C26D53', s3b: '#5B3A66', s3c: '#090F29',
      edge: 'rgba(186,230,253,0.38)',
    },
    alabaster: {
      base0: '#F6F2EA', base1: '#EDE6D8',
      s1a: '#DBEAFE', s1b: '#BAE6FD', s1c: '#EDE9FE',
      s2a: '#FFEDD5', s2b: '#FED7AA', s2c: '#F5EFE4',
      s3a: '#E0E7FF', s3b: '#FCE7F3', s3c: '#EFE9DD',
      edge: 'rgba(255,255,255,0.75)',
    },
    basalt: {
      base0: '#0E0D0C', base1: '#181512',
      s1a: '#D97757', s1b: '#7C3A22', s1c: '#1B1613',
      s2a: '#B45309', s2b: '#3A261B', s2c: '#141210',
      s3a: '#52473E', s3b: '#231F1B', s3c: '#0C0B0A',
      edge: 'rgba(246,189,96,0.28)',
    },
  };
  const c = palettes[mood] || palettes.cobalt;
  host.innerHTML = `
    <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="wb-base" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c.base0}"/>
          <stop offset="100%" stop-color="${c.base1}"/>
        </linearGradient>
        <linearGradient id="wb-s1" x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stop-color="${c.s1a}" stop-opacity="0.88"/>
          <stop offset="46%" stop-color="${c.s1b}" stop-opacity="0.72"/>
          <stop offset="100%" stop-color="${c.s1c}" stop-opacity="0.22"/>
        </linearGradient>
        <linearGradient id="wb-s2" x1="10%" y1="15%" x2="95%" y2="85%">
          <stop offset="0%" stop-color="${c.s2a}" stop-opacity="0.72"/>
          <stop offset="52%" stop-color="${c.s2b}" stop-opacity="0.86"/>
          <stop offset="100%" stop-color="${c.s2c}" stop-opacity="0.92"/>
        </linearGradient>
        <linearGradient id="wb-s3" x1="0%" y1="60%" x2="88%" y2="100%">
          <stop offset="0%" stop-color="${c.s3a}" stop-opacity="0.74"/>
          <stop offset="48%" stop-color="${c.s3b}" stop-opacity="0.62"/>
          <stop offset="100%" stop-color="${c.s3c}" stop-opacity="0.95"/>
        </linearGradient>
      </defs>
      <rect width="1600" height="1000" fill="url(#wb-base)"/>
      <!-- Upper Sweeping Silk Horizon Ribbon -->
      <path d="M -80 -40 L 1680 -40 L 1680 340 C 1220 210, 620 60, -80 390 Z" fill="url(#wb-s1)"/>
      <!-- Mid Architectural Curved Glass Fold -->
      <path d="M -80 375 C 460 155, 1080 285, 1680 560 L 1680 1040 L -80 1040 Z" fill="url(#wb-s2)"/>
      <path d="M -80 375 C 460 155, 1080 285, 1680 560" fill="none" stroke="${c.edge}" stroke-width="1.6"/>
      <!-- Lower Warm Refracted Counter-Horizon -->
      <path d="M -80 620 C 480 540, 1040 840, 1680 540 L 1680 1040 L -80 1040 Z" fill="url(#wb-s3)"/>
      <path d="M -80 620 C 480 540, 1040 840, 1680 540" fill="none" stroke="${c.edge}" stroke-width="1.2" opacity="0.65"/>
    </svg>
    <div class="wall-watermark">CONTINUITY</div>
  `;
}

function setWallMood(mood) {
  const overlay = document.getElementById('wall-overlay');
  if (!overlay) return;
  overlay.dataset.wallMood = mood;
  renderWallBackdrop(mood);
  document.querySelectorAll('.wall-mood-btn[data-wall-mood-pick]').forEach((b) => {
    b.classList.toggle('active', b.dataset.wallMoodPick === mood);
  });
}

function openExhibitionWall() {
  foley.playChime();
  const overlay = document.getElementById('wall-overlay');
  const grid = document.getElementById('wall-grid');
  if (!overlay || !grid) return;

  renderWallBackdrop(overlay.dataset.wallMood || 'cobalt');

  wallCleanups.forEach((fn) => fn());
  wallCleanups = [];
  grid.innerHTML = '';

  const frag = document.createDocumentFragment();
  const tiles = [];

  WALL_36_IDS.forEach((id) => {
    const p = PATTERNS.find((x) => x.id === id);
    if (!p) return;
    const tile = document.createElement('div');
    tile.className = 'wall-tile';
    tile.dataset.wallId = p.id;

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
      closeExhibitionWall();
      selectStudioStudy(p.id, { scrollToStudio: true });
    });

    frag.appendChild(tile);
    tiles.push(tile);
    wallCleanups.push(scheduler.mount(p.id, stage, { alwaysActive: true, mode: 'after', lockedMode: true }));
  });

  grid.appendChild(frag);
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  // Sweep dawn-aurora border spotlight across 3 live tiles at a time
  let cursor = 0;
  const sweep = () => {
    tiles.forEach((t) => t.classList.remove('aurora-lit'));
    if (tiles.length) {
      tiles[cursor % tiles.length].classList.add('aurora-lit');
      tiles[(cursor + 7) % tiles.length].classList.add('aurora-lit');
      tiles[(cursor + 19) % tiles.length].classList.add('aurora-lit');
      cursor = (cursor + 1) % tiles.length;
    }
  };
  sweep();
  clearInterval(wallAuroraTimer);
  wallAuroraTimer = setInterval(sweep, 1400);
}

function closeExhibitionWall() {
  const overlay = document.getElementById('wall-overlay');
  if (!overlay || !overlay.classList.contains('open')) return;
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  clearInterval(wallAuroraTimer);
  wallCleanups.forEach((fn) => fn());
  wallCleanups = [];
  const grid = document.getElementById('wall-grid');
  if (grid) grid.innerHTML = '';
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

  // Specimen Matrix 6x6 open/close + optical atmosphere switcher
  document.getElementById('open-wall-btn').addEventListener('click', openExhibitionWall);
  document.getElementById('wall-close-btn').addEventListener('click', closeExhibitionWall);
  document.querySelectorAll('.wall-mood-btn[data-wall-mood-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      foley.playTick(1400);
      setWallMood(btn.dataset.wallMoodPick);
    });
  });

  // Skill Modal
  document.getElementById('rail-skill').addEventListener('click', openSkillModal);
  document.getElementById('mob-skill').addEventListener('click', openSkillModal);
  document.getElementById('skill-close').addEventListener('click', closeSkillModal);
  document.getElementById('skill-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'skill-backdrop') closeSkillModal();
  });
  document.getElementById('skill-download-btn').addEventListener('click', downloadSkillFile);
  document.getElementById('skill-copy-all').addEventListener('click', () => {
    copyText(buildFullSkillPrompt(state.lang), `all 50 prompts (${state.lang.toUpperCase()})`);
  });
  document.querySelectorAll('.skill-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      foley.playTick(1300);
      state.skillTab = btn.dataset.skillTab;
      renderSkillModalBody();
    });
  });
  document.querySelectorAll('.lang-tab[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      foley.playTick(1360);
      state.lang = btn.dataset.lang;
      syncLangUI();
    });
  });

  // Curated chromatic quick-jump anchor pills
  document.querySelectorAll('.anchor-chip[data-pick-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      foley.playTick(1400);
      selectStudioStudy(btn.dataset.pickId);
    });
  });

  // Curated scenario filter pills + bundle copy
  document.querySelectorAll('.filter-pill[data-filter-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      foley.playTick(1280);
      state.filterKey = btn.dataset.filterKey;
      syncURL();
      renderChapters();
    });
  });
  document.getElementById('copy-bundle-btn').addEventListener('click', () => {
    const f = SCENARIO_FILTERS.find((x) => x.key === state.filterKey);
    if (!f || !f.ids) return;
    copyText(buildScenarioBundlePrompt(f), state.lang === 'zh' ? f.labelZh : f.label);
  });

  // Studio playback controls
  document.querySelectorAll('[data-studio-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      foley.playTick(1440);
      state.studioMode = btn.dataset.studioMode;
      syncURL();
      const p = PATTERNS.find((x) => x.id === state.activeId);
      if (p) mountStudioStage(p, { animateSettle: true });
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
  }, { passive: true });

  // Global Keyboard-First Studio Shortcuts (⌘K, Space, C, ←/→, Esc)
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      const inp = document.getElementById('study-search');
      if (inp) { inp.focus(); inp.select(); }
      return;
    }
    if (e.key === 'Escape') {
      closeExhibitionWall();
      closeSkillModal();
      return;
    }
    if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
    if (e.key === '/') {
      e.preventDefault();
      document.getElementById('study-search')?.focus();
    } else if (e.key === ' ') {
      e.preventDefault();
      scrubberCtrl.togglePause();
    } else if (e.key.toLowerCase() === 'c') {
      state.studioMode = state.studioMode === 'compare' ? 'after' : 'compare';
      syncURL();
      const p = PATTERNS.find((x) => x.id === state.activeId);
      if (p) mountStudioStage(p, { animateSettle: true });
      foley.playTick(1460);
    } else if (e.key === 'ArrowRight') {
      stepStudy(1);
    } else if (e.key === 'ArrowLeft') {
      stepStudy(-1);
    }
  });
}

function boot() {
  hydrateFromURL();
  renderShell();
  playgroundCtrl = mountLivePlayground(document.getElementById('playground'), { getLang: () => state.lang });
  renderChapters();
  initEmotiveOrb();
  initSearch();
  const scrubberCtrl = initScrubber();
  bindEvents(scrubberCtrl);
  selectStudioStudy(state.activeId, { animateSettle: false });
  syncLangUI();
}

boot();
