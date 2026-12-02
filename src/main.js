import './styles/main.css';
import { CHAPTERS, PATTERNS, buildFullSkillPrompt, buildSkillMarkdown, CLI_SNIPPETS } from './data/catalog.js';
import { INTERACTIVE_HINTS } from './demos/math.js';
import { DemoScheduler } from './demos/registry.js';

/* 8-Edition Chromatic Identity System (OpenAI-restrained museum pigments) */
const EDITION_META = {
  '1.0': {
    short: 'Spatial',
    color: '#2563EB',
    wash: 'rgba(37, 99, 235, 0.085)',
    glow: 'rgba(37, 99, 235, 0.22)',
    law: 'FLIP Transform · 0 Layout Shift',
  },
  '2.0': {
    short: 'State',
    color: '#7C3AED',
    wash: 'rgba(124, 58, 237, 0.085)',
    glow: 'rgba(124, 58, 237, 0.22)',
    law: 'Shared Container · Fluid Morph',
  },
  '3.0': {
    short: 'Tactile',
    color: '#EA580C',
    wash: 'rgba(234, 88, 12, 0.085)',
    glow: 'rgba(234, 88, 12, 0.22)',
    law: 'Spring RK4 · Rubber-Band Damping',
  },
  '4.0': {
    short: 'Precision',
    color: '#059669',
    wash: 'rgba(5, 150, 105, 0.085)',
    glow: 'rgba(5, 150, 105, 0.2)',
    law: 'Tabular Numerals · Zero Jitter',
  },
  '5.0': {
    short: 'Optics',
    color: '#0284C7',
    wash: 'rgba(2, 132, 199, 0.085)',
    glow: 'rgba(14, 165, 233, 0.24)',
    law: 'GLSL ES 3.00 · SDF Refraction',
  },
  '6.0': {
    short: 'Acoustic',
    color: '#DB2777',
    wash: 'rgba(219, 39, 119, 0.085)',
    glow: 'rgba(219, 39, 119, 0.2)',
    law: 'Harmonic Envelope · Phase Sync',
  },
  '7.0': {
    short: 'Desktop',
    color: '#D97706',
    wash: 'rgba(217, 119, 6, 0.09)',
    glow: 'rgba(217, 119, 6, 0.2)',
    law: 'Magnetic Inertia · Spatial Focus',
  },
  '8.0': {
    short: 'Hardware',
    color: '#DC2626',
    wash: 'rgba(220, 38, 38, 0.085)',
    glow: 'rgba(220, 38, 38, 0.22)',
    law: 'Machined Detents · Tactile LEDs',
  },
};

const ANCHOR_PICKS = [
  { id: '5.1', label: 'Liquid Glass' },
  { id: '5.3', label: 'Elastic Wire' },
  { id: '2.1', label: 'Dynamic Island' },
  { id: '1.1', label: 'Shared-Element' },
  { id: '8.2', label: 'Nothing Matrix' },
  { id: '8.1', label: 'Dieter Rams' },
];

const state = {
  activeId: '5.1',
  lang: 'en',          // 'en' | 'zh'
  studioMode: 'after', // 'after' | 'before' | 'compare'
  slowMo: false,
  skillOpen: false,
  skillTab: 'download',
};

const scheduler = new DemoScheduler();
let studioCleanups = [];
let galleryCleanups = [];
let toastTimer = null;

function editionMeta(ed) {
  return EDITION_META[ed] || EDITION_META['5.0'];
}

function applyActiveEditionTheme(ed) {
  const m = editionMeta(ed);
  const root = document.documentElement;
  root.style.setProperty('--active-accent', m.color);
  root.style.setProperty('--active-wash', m.wash);
  root.style.setProperty('--active-glow', m.glow);
}

function showToast(msg) {
  const el = document.getElementById('site-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2100);
}

async function copyText(text, label) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(`Copied ${label}`);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast(`Copied ${label}`);
  }
}

function downloadSkillFile() {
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
  showToast(`Downloaded ${a.download}`);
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
            <div class="rail-section-lbl">Explore</div>
            <a class="rail-link active" href="#studio" data-rail="studio">
              <span class="rail-link-l">
                <span class="rail-dot" style="--dot:var(--active-accent)"></span>
                <span>Live Studio</span>
              </span>
              <span class="rail-num">60fps</span>
            </a>
            <a class="rail-link" href="#chapters" data-rail="all">
              <span class="rail-link-l">
                <span class="rail-dot" style="--dot:#0D0D0F"></span>
                <span>All Specimens</span>
              </span>
              <span class="rail-num">50</span>
            </a>
          </nav>

          <nav class="rail-nav-group">
            <div class="rail-section-lbl">Editions</div>
            ${CHAPTERS.map((ch) => {
              const m = editionMeta(ch.id);
              return `
              <a class="rail-link" href="#chapter-${ch.id}" data-rail-ch="${ch.id}" style="--dot:${m.color};--dot-wash:${m.wash}">
                <span class="rail-link-l">
                  <span class="rail-dot"></span>
                  <span>${m.short}</span>
                </span>
                <span class="rail-num">${ch.id}</span>
              </a>
            `;
            }).join('')}
          </nav>
        </div>

        <div class="rail-bottom">
          <button class="oai-btn full" id="rail-lang" type="button">Language: EN / 中文</button>
          <button class="oai-btn primary full" id="rail-skill" type="button">Install Skill</button>
        </div>
      </aside>

      <!-- Main Open Porcelain Canvas with Airy Daylight Chromatic Aura -->
      <main class="oai-canvas">
        <div class="hero-aurora" aria-hidden="true"></div>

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
              <span>Interactive Motion Reference · Editions 1.0–8.0</span>
            </div>

            <h1 class="opening-headline">
              <span>Motion that feels</span>
              <span class="emotive-point-inline" id="emotive-orb" title="Click for a surprise study"></span>
              <span>inevitable.</span>
            </h1>

            <p class="opening-sub">
              Fifty live interface continuity specimens built in native WebGL2, Canvas, SVG, and CSS.
              Compare Default AI against Continuity● side-by-side in synced 60fps, inspect in slow motion, and copy production prompts.
            </p>
            <p class="opening-sub-zh">
              50 项原生纯代码 60fps 交互连续性标本——零录屏，支持双屏同频对照「普通 AI 硬切」与「Continuity●」，并一键复制中英文 AI Prompt。
            </p>

            <div class="search-bar-row">
              <span class="oai-search-icon" aria-hidden="true">⌕</span>
              <input
                class="oai-search-box"
                id="study-search"
                type="search"
                autocomplete="off"
                placeholder="Search 50 studies (e.g. liquid glass, 灵动岛, Nothing, slider)..."
              />
              <div class="search-results-pop" id="search-results" role="listbox"></div>
            </div>

            <!-- Anchor #2: Curated Chromatic Quick-Jump Study Pills -->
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
                    <span>${pick.label}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </section>

          <!-- Anchor #3: Expansive Interactive Specimen Studio + Zero-Tear Synced Compare -->
          <section class="studio-section" id="studio">
            <div class="studio-viewport-card" id="studio-card">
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

              <div class="studio-bottom-bar">
                <button class="step-btn" id="studio-prev" type="button" aria-label="Previous study">‹</button>
                <span id="studio-bottom-title">5.1 WebGL2 Liquid Glass Lens</span>
                <button class="step-btn" id="studio-next" type="button" aria-label="Next study">›</button>
              </div>
            </div>

            <!-- Clean 2-Column OpenAI Spec Strip -->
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
                    <span>Core Recipe</span>
                  </span>
                  <button class="oai-btn" id="spec-copy-code" type="button" style="height:28px;padding:0 11px;font-size:11.5px">Copy Code</button>
                </div>
                <pre class="spec-code-pre" id="spec-code"></pre>
                <div class="spec-pane-foot">
                  <span style="font-size:12px;color:var(--ink-muted)">GPU-composited · Interruptible · Reduced-motion safe</span>
                </div>
              </div>
            </div>
          </section>

          <!-- Anchor #4: Calm 3-Pillar Editorial Signature Strip -->
          <section class="oai-pillars" aria-label="Studio architecture">
            <div class="pillar-item">
              <div class="pillar-icon" style="--p-color:#2563EB;--p-wash:rgba(37,99,235,0.09)">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="5.5" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="8" r="2" fill="currentColor"/></svg>
              </div>
              <div class="pillar-title">50 Live Native Engines</div>
              <p class="pillar-desc">Real-time WebGL2 shaders, Canvas 2D physics, SVG curves, and FLIP transforms running at 60fps—zero prerecorded videos.</p>
              <p class="pillar-desc-zh">全部由原生 WebGL2、Canvas、SVG 与 CSS 实时演算，60fps 真交互，拒绝任何录屏视频。</p>
            </div>

            <div class="pillar-item">
              <div class="pillar-icon" style="--p-color:#7C3AED;--p-wash:rgba(124,58,237,0.09)">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1.75" y="3" width="5.25" height="10" rx="1.6" stroke="currentColor" stroke-width="1.4"/><rect x="9" y="3" width="5.25" height="10" rx="1.6" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.4"/></svg>
              </div>
              <div class="pillar-title">Side-by-Side Synced Compare</div>
              <p class="pillar-desc">Watch Default AI's stepped teleports next to Continuity● spring physics on one locked clock with zero visual tearing.</p>
              <p class="pillar-desc-zh">同一全局时钟双屏对照「普通 AI 硬切」与「Continuity● 连续物理」，完整构图零割裂。</p>
            </div>

            <div class="pillar-item">
              <div class="pillar-icon" style="--p-color:#059669;--p-wash:rgba(5,150,105,0.09)">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M5 4.5L2 8l3 3.5M11 4.5L14 8l-3 3.5M9.2 3.2L6.8 12.8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </div>
              <div class="pillar-title">Bilingual Prompts & SKILL.md</div>
              <p class="pillar-desc">Copy calibrated EN/中文 AI prompts per pattern or install the complete 50-pattern Agent Skill in one click.</p>
              <p class="pillar-desc-zh">每一项标本皆附可直接粘贴的中英文 AI Prompt，也支持一键下载或 CLI 安装完整 SKILL.md。</p>
            </div>
          </section>

          <!-- Anchor #5: All 8 Chromatic Editorial Chapters -->
          <section class="chapters-flow" id="chapters"></section>

          <footer class="oai-footer">
            <span>Continuity● — 50 Live Studies in Interface Motion</span>
            <span>Native WebGL2 · Canvas 2D · SVG · CSS · Zero video loops</span>
          </footer>
        </div>
      </main>
    </div>

    <!-- Install Skill Modal -->
    <div class="modal-backdrop" id="skill-backdrop" aria-hidden="true" role="dialog" aria-modal="true">
      <div class="skill-shell">
        <div class="modal-hdr">
          <div>
            <div style="font-size:12px;color:var(--ink-muted);margin-bottom:2px">Agent Skill · Editions 1.0–8.0 (50 Patterns)</div>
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
            <button class="oai-btn" id="skill-copy-all" type="button">Copy All 50</button>
            <button class="oai-btn primary" id="skill-download-btn" type="button">Download SKILL.md</button>
          </div>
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
    const pool = PATTERNS.filter((p) => p.id !== state.activeId);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    selectStudioStudy(pick.id);
    showToast(`Loaded ${pick.id} ${pick.title}`);
  });
}

/* ================= Instant Bilingual Search Bar ================= */
function initSearch() {
  const input = document.getElementById('study-search');
  const pop = document.getElementById('search-results');

  const renderMatches = (q) => {
    const clean = q.trim().toLowerCase();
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
      pop.innerHTML = `<div style="padding:12px;font-size:13px;color:var(--ink-muted)">No matching studies</div>`;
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
      pop.querySelectorAll('.sr-item').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectStudioStudy(btn.dataset.srId, { scrollToStudio: true });
          input.value = '';
          pop.classList.remove('open');
        });
      });
    }
    pop.classList.add('open');
  };

  input.addEventListener('input', () => renderMatches(input.value));
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-bar-row')) pop.classList.remove('open');
  });
}

/* ================= Expansive Studio + Zero-Tear Side-by-Side Synced Compare ================= */
function mountStudioStage(pattern) {
  studioCleanups.forEach((fn) => fn());
  studioCleanups = [];

  const card = document.getElementById('studio-card');
  const area = document.getElementById('studio-live-area');
  const isDark = pattern.theme === 'dark';
  card.classList.toggle('theme-dark', isDark);
  area.classList.toggle('is-compare', state.studioMode === 'compare');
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
          <span class="compare-tag">Stepped / Flat</span>
        </div>
        <div class="compare-stage ${themeCls}" data-compare-slot="before"></div>
      </div>

      <div class="compare-vs-pill" aria-hidden="true">VS</div>

      <div class="compare-pane after">
        <div class="compare-pane-hdr">
          <span class="compare-pane-lbl"><span class="compare-dot"></span>AFTER · Continuity●</span>
          <span class="compare-tag">Synced 60fps</span>
        </div>
        <div class="compare-stage ${themeCls}" data-compare-slot="after"></div>
      </div>
    `;
    area.appendChild(deck);

    // Mount both full unobstructed 16:10 frames on the exact same shared DemoScheduler virtualT clock
    studioCleanups.push(scheduler.mount(pattern.id, deck.querySelector('[data-compare-slot="before"]'), { alwaysActive: true, mode: 'before', lockedMode: true }));
    studioCleanups.push(scheduler.mount(pattern.id, deck.querySelector('[data-compare-slot="after"]'), { alwaysActive: true, mode: 'after', lockedMode: true }));
  } else {
    studioCleanups.push(scheduler.mount(pattern.id, area, { alwaysActive: true, mode: state.studioMode, lockedMode: true }));
  }
}

function selectStudioStudy(id, { scrollToStudio = false } = {}) {
  const pattern = PATTERNS.find((p) => p.id === id);
  if (!pattern) return;
  state.activeId = id;

  applyActiveEditionTheme(pattern.edition);

  const ch = CHAPTERS.find((c) => c.id === pattern.edition);
  document.getElementById('studio-badge-txt').textContent = `${pattern.id} · ${ch ? ch.title : pattern.edition}`;
  document.getElementById('studio-bottom-title').textContent = `${pattern.id} ${pattern.title}${state.lang === 'zh' && pattern.titleZh ? ` · ${pattern.titleZh}` : ''}`;

  document.getElementById('spec-title-lbl').textContent = `AI Prompt · ${pattern.id} ${pattern.title}`;
  document.getElementById('spec-prompt').textContent = state.lang === 'zh' ? pattern.promptZh : pattern.promptEn;
  document.getElementById('spec-code').textContent = pattern.code;
  document.getElementById('spec-copy-prompt').textContent = state.lang === 'zh' ? 'Copy Prompt (中文)' : 'Copy Prompt (EN)';
  document.getElementById('spec-meta').innerHTML = `
    <span>${pattern.curve}</span>
    <span>${pattern.duration}</span>
    ${INTERACTIVE_HINTS[pattern.id] ? `<span style="color:var(--active-accent);font-weight:500">● ${INTERACTIVE_HINTS[pattern.id]}</span>` : ''}
  `;

  document.querySelectorAll('.oai-card').forEach((card) => {
    card.classList.toggle('active', card.dataset.studyId === id);
  });
  document.querySelectorAll('.anchor-chip[data-pick-id]').forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.pickId === id);
  });

  mountStudioStage(pattern);

  if (scrollToStudio) {
    document.getElementById('studio').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

/* ================= 8 Chromatic Editorial Chapters ================= */
function renderChapters() {
  galleryCleanups.forEach((fn) => fn());
  galleryCleanups = [];

  const host = document.getElementById('chapters');
  host.innerHTML = '';
  const frag = document.createDocumentFragment();

  CHAPTERS.forEach((ch) => {
    const items = PATTERNS.filter((p) => p.edition === ch.id);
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
        <span class="oai-card-cue">Inspect ↑</span>
      `;

      card.appendChild(stage);
      card.appendChild(meta);

      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-interactive="true"]')) return;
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
}

/* ================= Language & Skill Modal ================= */
function syncLangUI() {
  document.body.classList.toggle('lang-zh', state.lang === 'zh');
  const lbl = state.lang === 'zh' ? '中文' : 'EN / 中文';
  document.getElementById('rail-lang').textContent = state.lang === 'zh' ? 'Language: 中文' : 'Language: EN / 中文';
  document.getElementById('mob-lang').textContent = lbl;
  document.getElementById('spec-lang-btn').textContent = lbl;

  document.querySelectorAll('.lang-tab[data-lang]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === state.lang);
  });
  document.querySelectorAll('.oai-chapter-thesis[data-chapter]').forEach((el) => {
    const ch = CHAPTERS.find((c) => c.id === el.dataset.chapter);
    if (ch) el.textContent = state.lang === 'zh' ? ch.thesisZh : ch.thesis;
  });

  const p = PATTERNS.find((x) => x.id === state.activeId);
  if (p) {
    document.getElementById('spec-prompt').textContent = state.lang === 'zh' ? p.promptZh : p.promptEn;
    document.getElementById('spec-copy-prompt').textContent = state.lang === 'zh' ? 'Copy Prompt (中文)' : 'Copy Prompt (EN)';
    document.getElementById('studio-bottom-title').textContent = `${p.id} ${p.title}${state.lang === 'zh' && p.titleZh ? ` · ${p.titleZh}` : ''}`;
  }
  if (state.skillOpen) renderSkillModalBody();
}

function openSkillModal() {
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
          <div style="font-size:12px;color:var(--ink-muted);margin-top:2px">50 production continuity specs · ${kb} KB</div>
        </div>
        <button class="oai-btn" id="skill-copy-md" type="button">Copy File</button>
      </div>
      <pre class="spec-code-pre" style="max-height:240px;overflow-y:auto"></pre>
    `;
    body.querySelector('pre').textContent = md.slice(0, 1350) + '\n\n... (all 50 patterns included)';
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

function bindEvents() {
  const toggleLang = () => {
    state.lang = state.lang === 'en' ? 'zh' : 'en';
    syncLangUI();
  };
  document.getElementById('rail-lang').addEventListener('click', toggleLang);
  document.getElementById('mob-lang').addEventListener('click', toggleLang);
  document.getElementById('spec-lang-btn').addEventListener('click', toggleLang);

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
    btn.addEventListener('click', () => { state.skillTab = btn.dataset.skillTab; renderSkillModalBody(); });
  });
  document.querySelectorAll('.lang-tab[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => { state.lang = btn.dataset.lang; syncLangUI(); });
  });

  // Curated chromatic quick-jump anchor pills
  document.querySelectorAll('.anchor-chip[data-pick-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectStudioStudy(btn.dataset.pickId);
    });
  });

  // Studio playback controls
  document.querySelectorAll('[data-studio-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.studioMode = btn.dataset.studioMode;
      const p = PATTERNS.find((x) => x.id === state.activeId);
      if (p) mountStudioStage(p);
    });
  });

  document.getElementById('studio-slowmo').addEventListener('click', () => {
    state.slowMo = !state.slowMo;
    document.getElementById('studio-slowmo').classList.toggle('active', state.slowMo);
    scheduler.setSlowMo(state.slowMo);
  });

  const stepStudy = (delta) => {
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

  // Active left-rail link highlight on scroll
  const chEls = CHAPTERS.map((c) => document.getElementById(`chapter-${c.id}`)).filter(Boolean);
  window.addEventListener('scroll', () => {
    let activeCh = null;
    for (const el of chEls) {
      if (el.getBoundingClientRect().top <= 160) activeCh = el.id.replace('chapter-', '');
    }
    document.querySelectorAll('[data-rail-ch]').forEach((a) => {
      a.classList.toggle('active', a.dataset.railCh === activeCh);
    });
    document.querySelector('[data-rail="studio"]')?.classList.toggle('active', !activeCh);
  }, { passive: true });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSkillModal();
    if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
    if (e.key === 'ArrowRight') stepStudy(1);
    if (e.key === 'ArrowLeft') stepStudy(-1);
  });
}

function boot() {
  renderShell();
  renderChapters();
  initEmotiveOrb();
  initSearch();
  bindEvents();
  selectStudioStudy(state.activeId);
  syncLangUI();
}

boot();
