import './styles/main.css';
import { EDITIONS, CHAPTERS, HERO_PRESETS, PATTERNS, buildFullSkillPrompt, buildSkillMarkdown, CLI_SNIPPETS } from './data/catalog.js';
import { INTERACTIVE_HINTS } from './demos/math.js';
import { DemoScheduler } from './demos/registry.js';

const state = {
  edition: 'all',
  lang: 'en',        // 'en' | 'zh'
  wallDark: false,   // false = Warm Exhibition Paper, true = Studio Obsidian
  wallMode: 'after', // 'after' (Continuity) | 'before' (Default AI)
  slowMo: false,
  heroId: '5.1',
  heroWipe: 44,
  modalId: null,
  modalTab: 'prompt',
  modalMode: 'after',
  modalPaused: false,
  skillOpen: false,
  skillTab: 'download',
};

const scheduler = new DemoScheduler();
let heroCleanups = [];
let cardCleanups = [];
let modalCleanups = [];
let toastTimer = null;

function getFilteredPatterns() {
  if (state.edition === 'all') return PATTERNS;
  return PATTERNS.filter((p) => p.edition === state.edition);
}

function getEditionLabel(ed) {
  return EDITIONS.find((e) => e.id === ed)?.label || `Edition ${ed}`;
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
    <header class="studio-bar">
      <div class="studio-bar-inner">
        <a class="brand-mark" id="wordmark" href="#top" aria-label="Continuity Studio Home">
          <span>CONTINUITY</span><span class="brand-dot"></span>
        </a>
        <div class="bar-tools">
          <button class="tool-seg" id="btn-wall-theme" type="button" title="Toggle Exhibition Paper / Studio Obsidian">
            <span class="status-pip"></span>
            <span id="lbl-wall-theme">Paper</span>
          </button>
          <button class="tool-seg" id="btn-wall-mode" type="button" title="Flip all 50 studies between Continuity and Default AI">
            <span class="status-pip"></span>
            <span id="lbl-wall-mode">After<span class="hide-sm">: Continuity</span></span>
          </button>
          <button class="tool-seg" id="btn-slowmo" type="button" aria-pressed="false">
            <span class="status-pip"></span>
            <span>0.3×<span class="hide-sm"> Slow</span></span>
          </button>
          <button class="tool-seg" id="btn-lang-toggle" type="button" title="Switch EN / 中文">
            <span id="lbl-lang">EN / 中文</span>
          </button>
          <button class="tool-seg cta" id="btn-install-skill" type="button">
            <span>Install Skill</span>
          </button>
        </div>
      </div>
    </header>

    <main class="exhibition-wrap" id="top">
      <section class="poster-masthead">
        <h1 class="poster-title">CONTINUITY<span class="poster-title-dot">.</span></h1>
        <div class="poster-meta">
          <span class="poster-kicker">Specimen Archive · Editions 01—08</span>
          <p class="poster-desc">
            Fifty live interface motion specimens engineered in native WebGL2, Canvas, SVG, and CSS.
            Zero video loops. Zero framework lock-in. Flip the wall between Paper &amp; Obsidian, or toggle Default AI vs. Continuity live.
          </p>
          <p class="poster-desc-zh">
            50 项零视频纯代码 60fps 交互动效标本馆——支持一键切换浅纸/暗黑画廊幕墙，支持全墙实时对比「普通 AI 硬切」与「Continuity● 连续性动效」，点击任意标本即可查看中英文 AI Prompt。
          </p>
          <div class="poster-stats">
            <span>50 SPECIMENS</span>
            <span>13 PLAYABLE</span>
            <span>60 FPS NATIVE</span>
          </div>
        </div>
      </section>

      <section class="hero-specimen-band" aria-label="Interactive Before and After Curtain">
        <aside class="hero-rail">
          <div>
            <div class="rail-label">00 / Live Curtain Comparison</div>
            <div class="preset-stack" role="group" aria-label="Curtain presets">
              ${HERO_PRESETS.map((hp) => `
                <button class="preset-row${hp.id === state.heroId ? ' active' : ''}" data-hero-id="${hp.id}" type="button">
                  <span class="preset-num">${hp.id}</span>
                  <span class="preset-name">${hp.label}</span>
                  <span class="preset-num">↗</span>
                </button>
              `).join('')}
            </div>
          </div>
          <div class="rail-foot">
            <p class="rail-hint">Drag the hairline divider across the live specimen to slice Default AI output against Continuity physics.</p>
            <button class="text-link-btn" id="hero-inspect-btn" type="button">Inspect specimen &amp; prompt →</button>
            <button class="text-link-btn" id="hero-split-btn" type="button">Open stacked split view →</button>
          </div>
        </aside>

        <div class="curtain-stage theme-white" id="hero-curtain-stage" style="--wipe:44%" aria-label="Drag divider to compare Before and After">
          <div class="curtain-layer after" id="hero-layer-after"></div>
          <div class="curtain-layer before" id="hero-layer-before"></div>
          <span class="curtain-tag left">BEFORE · DEFAULT AI</span>
          <span class="curtain-tag right">AFTER · CONTINUITY●</span>
          <div class="curtain-divider">
            <div class="curtain-handle" aria-hidden="true">‹›</div>
          </div>
        </div>
      </section>

      <nav class="index-strip" aria-label="Filter editions">
        <div class="index-tabs" id="index-tabs" role="tablist">
          <div class="index-underline" id="index-underline"></div>
          ${EDITIONS.map((ed) => `
            <button
              class="index-tab${ed.id === state.edition ? ' active' : ''}"
              data-edition="${ed.id}"
              role="tab"
              aria-selected="${ed.id === state.edition ? 'true' : 'false'}"
              type="button"
            >${ed.label.toUpperCase()}</button>
          `).join('')}
        </div>
      </nav>

      <section class="monograph-flow" id="monograph-flow" aria-live="polite"></section>
    </main>

    <footer class="studio-footer">
      <span>CONTINUITY● — INTERFACE MOTION SPECIMEN WALL · EDITIONS 1.0–8.0</span>
      <span>WEBGL2 / CANVAS 2D / SVG / GPU CSS · ZERO VIDEO LOOPS</span>
    </footer>

    <!-- Detail Lightbox Modal -->
    <div class="modal-backdrop" id="modal-backdrop" aria-hidden="true" role="dialog" aria-modal="true">
      <div class="modal-shell" id="modal-shell">
        <div class="modal-stage-col">
          <div class="modal-stage-top">
            <div class="mode-switch" role="group" aria-label="Comparison Mode">
              <button class="mode-btn active" data-mode="after" type="button">Continuity●</button>
              <button class="mode-btn" data-mode="before" type="button">Default AI</button>
              <button class="mode-btn" data-mode="split" type="button">Split</button>
            </div>
            <span id="modal-interactive-hint" style="font-family:var(--font-mono);font-size:11px;color:var(--ink-muted);display:none"></span>
          </div>
          <div class="modal-stage-area theme-white" id="modal-stage"></div>
          <div class="modal-stage-bar">
            <div style="display:flex;align-items:center;gap:8px">
              <button class="flat-btn" id="modal-pause" type="button">Pause</button>
              <button class="flat-btn" id="modal-slowmo" type="button">0.3× Slow</button>
            </div>
            <div style="display:flex;align-items:center;gap:8px">
              <button class="flat-btn" id="modal-prev" type="button">← Prev</button>
              <button class="flat-btn" id="modal-next" type="button">Next →</button>
            </div>
          </div>
        </div>

        <div class="modal-info-col">
          <div class="modal-info-hdr">
            <div>
              <div id="modal-meta" style="font-family:var(--font-mono);font-size:11px;color:var(--ink-faint);margin-bottom:4px"></div>
              <h2 id="modal-title" style="font-size:21px;font-weight:600;letter-spacing:-0.025em;line-height:1.15"></h2>
              <div id="modal-title-zh" style="font-size:13px;color:var(--ink-muted);margin-top:3px;display:none"></div>
            </div>
            <button class="modal-close" id="modal-close" type="button" aria-label="Close modal">✕</button>
          </div>

          <div class="modal-tabs">
            <div class="modal-tab-group" role="tablist">
              <button class="modal-tab active" data-tab="prompt" type="button">AI Prompt</button>
              <button class="modal-tab" data-tab="code" type="button">Recipe</button>
              <button class="modal-tab" data-tab="specs" type="button">Specs</button>
            </div>
            <div class="lang-inline" role="group" aria-label="Prompt Language">
              <button class="lang-inline-btn active" data-lang="en" type="button">EN</button>
              <button class="lang-inline-btn" data-lang="zh" type="button">中文</button>
            </div>
          </div>

          <div class="modal-body" id="modal-body"></div>

          <div class="copy-bar">
            <span id="modal-copy-hint" style="font-family:var(--font-mono);font-size:11px;color:var(--ink-faint)">Cursor / Claude Code / Antigravity</span>
            <button class="flat-btn primary" id="modal-copy-btn" type="button">Copy Prompt</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Install Skill Modal -->
    <div class="modal-backdrop" id="skill-backdrop" aria-hidden="true" role="dialog" aria-modal="true">
      <div class="skill-shell" id="skill-shell">
        <div class="modal-info-hdr">
          <div>
            <div style="font-family:var(--font-mono);font-size:11px;color:var(--ink-faint);margin-bottom:4px">AGENT SKILL · EDITIONS 1.0–8.0 (50 PATTERNS)</div>
            <h2 style="font-size:20px;font-weight:600;letter-spacing:-0.025em">Install Continuity Skill</h2>
          </div>
          <button class="modal-close" id="skill-close" type="button" aria-label="Close skill modal">✕</button>
        </div>

        <div class="modal-tabs">
          <div class="modal-tab-group" role="tablist">
            <button class="modal-tab skill-tab active" data-skill-tab="download" type="button">SKILL.md</button>
            <button class="modal-tab skill-tab" data-skill-tab="cli" type="button">CLI Setup</button>
            <button class="modal-tab skill-tab" data-skill-tab="raw" type="button">Raw Prompt</button>
          </div>
          <div class="lang-inline" role="group" aria-label="Skill Language">
            <button class="lang-inline-btn active" data-lang="en" type="button">EN</button>
            <button class="lang-inline-btn" data-lang="zh" type="button">中文</button>
          </div>
        </div>

        <div class="modal-body" id="skill-body"></div>

        <div class="copy-bar">
          <span style="font-family:var(--font-mono);font-size:11px;color:var(--ink-faint)">Antigravity · Claude Code · Cursor</span>
          <div style="display:flex;gap:8px">
            <button class="flat-btn" id="skill-copy-all" type="button">Copy All 50</button>
            <button class="flat-btn primary" id="skill-download-btn" type="button">Download SKILL.md</button>
          </div>
        </div>
      </div>
    </div>

    <div class="site-toast" id="site-toast" role="status" aria-live="polite"></div>
  `;
}

function mountHeroCurtain(studyId) {
  heroCleanups.forEach((fn) => fn());
  heroCleanups = [];

  const pattern = PATTERNS.find((p) => p.id === studyId) || PATTERNS[0];
  state.heroId = pattern.id;

  const stage = document.getElementById('hero-curtain-stage');
  const layerAfter = document.getElementById('hero-layer-after');
  const layerBefore = document.getElementById('hero-layer-before');

  stage.className = `curtain-stage ${pattern.theme === 'dark' ? 'theme-dark' : 'theme-white'}`;
  stage.style.setProperty('--wipe', `${state.heroWipe}%`);

  document.querySelectorAll('.preset-row').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.heroId === pattern.id);
  });

  heroCleanups.push(scheduler.mount(pattern.id, layerAfter, { alwaysActive: true, mode: 'after', lockedMode: true }));
  heroCleanups.push(scheduler.mount(pattern.id, layerBefore, { alwaysActive: true, mode: 'before', lockedMode: true }));
}

function bindHeroCurtainDrag() {
  const stage = document.getElementById('hero-curtain-stage');
  let dragging = false;

  const updateWipe = (clientX) => {
    const r = stage.getBoundingClientRect();
    if (r.width <= 0) return;
    const pct = Math.max(8, Math.min(92, ((clientX - r.left) / r.width) * 100));
    state.heroWipe = pct;
    stage.style.setProperty('--wipe', `${pct.toFixed(2)}%`);
  };

  stage.addEventListener('pointerdown', (e) => {
    dragging = true;
    stage.setPointerCapture(e.pointerId);
    updateWipe(e.clientX);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    updateWipe(e.clientX);
  });
  stage.addEventListener('pointerup', () => { dragging = false; });
  stage.addEventListener('pointercancel', () => { dragging = false; });
}

function positionIndexUnderline() {
  const tabs = document.getElementById('index-tabs');
  const bar = document.getElementById('index-underline');
  const active = tabs?.querySelector('.index-tab.active');
  if (!bar || !active) return;
  bar.style.left = `${active.offsetLeft}px`;
  bar.style.width = `${active.offsetWidth}px`;
}

function syncLangUI() {
  document.body.classList.toggle('lang-zh', state.lang === 'zh');
  document.getElementById('btn-lang-toggle')?.classList.toggle('active', state.lang === 'zh');
  document.getElementById('lbl-lang').textContent = state.lang === 'zh' ? '中文' : 'EN';

  document.querySelectorAll('.lang-inline-btn[data-lang]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === state.lang);
  });
  document.querySelectorAll('.chapter-thesis[data-chapter]').forEach((el) => {
    const ch = CHAPTERS.find((c) => c.id === el.dataset.chapter);
    if (ch) el.textContent = state.lang === 'zh' ? ch.thesisZh : ch.thesis;
  });
  if (state.modalId) {
    const pattern = PATTERNS.find((p) => p.id === state.modalId);
    const zhEl = document.getElementById('modal-title-zh');
    if (pattern && zhEl) {
      zhEl.textContent = pattern.titleZh;
      zhEl.style.display = state.lang === 'zh' && pattern.titleZh ? 'block' : 'none';
    }
    renderModalContent();
  }
  if (state.skillOpen) renderSkillModalBody();
}

function syncWallThemeUI() {
  document.body.classList.toggle('wall-dark', state.wallDark);
  const btn = document.getElementById('btn-wall-theme');
  const lbl = document.getElementById('lbl-wall-theme');
  btn?.classList.toggle('active', state.wallDark);
  if (lbl) lbl.textContent = state.wallDark ? 'Obsidian' : 'Paper';
}

function syncWallModeUI() {
  const btn = document.getElementById('btn-wall-mode');
  const lbl = document.getElementById('lbl-wall-mode');
  const isBefore = state.wallMode === 'before';
  btn?.classList.toggle('active', isBefore);
  if (lbl) {
    lbl.innerHTML = isBefore
      ? 'Before<span class="hide-sm">: Default AI</span>'
      : 'After<span class="hide-sm">: Continuity</span>';
  }
  scheduler.setWallMode(state.wallMode);
}

function syncSlowMoUI() {
  const hdrBtn = document.getElementById('btn-slowmo');
  const modBtn = document.getElementById('modal-slowmo');
  [hdrBtn, modBtn].forEach((btn) => {
    if (!btn) return;
    btn.classList.toggle('active', state.slowMo);
    btn.setAttribute('aria-pressed', String(state.slowMo));
  });
  scheduler.setSlowMo(state.slowMo);
}

function createSpecimenCell(p) {
  const cell = document.createElement('article');
  cell.className = 'specimen-cell';
  cell.tabIndex = 0;
  cell.setAttribute('role', 'button');
  cell.setAttribute('aria-label', `${p.id} ${p.title}`);

  const hint = INTERACTIVE_HINTS[p.id];
  const head = document.createElement('div');
  head.className = 'specimen-head';
  head.innerHTML = `
    <div class="specimen-label">
      <span class="specimen-id">${p.id}</span>
      <h3 class="specimen-name">${p.title}</h3>
      <span class="specimen-name-zh">${p.titleZh}</span>
    </div>
    <span class="specimen-cue">
      ${hint ? `<span class="live-dot"></span><span>${hint}</span>` : '<span>Inspect ↗</span>'}
    </span>
  `;

  const wrap = document.createElement('div');
  wrap.className = 'specimen-stage-wrap';
  const stage = document.createElement('div');
  stage.className = `study-stage ${p.theme === 'dark' ? 'theme-dark' : 'theme-white'}`;
  wrap.appendChild(stage);

  cell.appendChild(head);
  cell.appendChild(wrap);

  cell.addEventListener('click', (e) => {
    if (e.target.closest('[data-interactive="true"]')) return;
    openModal(p.id, state.wallMode);
  });
  cell.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openModal(p.id, state.wallMode);
    }
  });

  const cleanup = scheduler.mount(p.id, stage, { alwaysActive: false, mode: state.wallMode, lockedMode: false });
  cardCleanups.push(cleanup);

  return cell;
}

function renderGallery() {
  cardCleanups.forEach((fn) => fn());
  cardCleanups = [];

  const flow = document.getElementById('monograph-flow');
  const list = getFilteredPatterns();
  const activeChapters = state.edition === 'all'
    ? CHAPTERS
    : CHAPTERS.filter((c) => c.id === state.edition);

  flow.innerHTML = '';
  const frag = document.createDocumentFragment();

  activeChapters.forEach((ch) => {
    const chapterPatterns = list.filter((p) => p.edition === ch.id);
    if (!chapterPatterns.length) return;

    const block = document.createElement('section');
    block.className = 'chapter-block';

    const banner = document.createElement('div');
    banner.className = 'chapter-banner';
    banner.innerHTML = `
      <span class="chapter-index">${ch.num} / ${ch.id}</span>
      <div class="chapter-heading-wrap">
        <h2 class="chapter-heading">${ch.title}</h2>
        <span class="chapter-heading-zh">${ch.titleZh}</span>
      </div>
      <div class="chapter-thesis-col">
        <p class="chapter-thesis" data-chapter="${ch.id}">${state.lang === 'zh' ? ch.thesisZh : ch.thesis}</p>
        <span class="chapter-count">${chapterPatterns.length} SPECIMENS</span>
      </div>
    `;

    // 8-item Chapter 1.0 uses 2-col (4 clean rows); 6-item Chapters 2.0–8.0 use expansive 3-col wall (2 clean rows, zero orphans!)
    const wall = document.createElement('div');
    wall.className = `specimen-wall${chapterPatterns.length === 8 ? ' cols-2' : ''}`;
    chapterPatterns.forEach((p) => wall.appendChild(createSpecimenCell(p)));

    block.appendChild(banner);
    block.appendChild(wall);
    frag.appendChild(block);
  });

  flow.appendChild(frag);
}

function unmountModalStages() {
  modalCleanups.forEach((fn) => fn());
  modalCleanups = [];
}

function mountModalStage(pattern) {
  unmountModalStages();
  const stage = document.getElementById('modal-stage');
  stage.className = `modal-stage-area ${pattern.theme === 'dark' ? 'theme-dark' : 'theme-white'}`;
  stage.innerHTML = '';

  const hint = INTERACTIVE_HINTS[pattern.id];
  const hintEl = document.getElementById('modal-interactive-hint');
  if (hint && state.modalMode === 'after') {
    hintEl.style.display = 'inline-flex';
    hintEl.style.alignItems = 'center';
    hintEl.style.gap = '6px';
    hintEl.innerHTML = `<span class="live-dot"></span><span>${hint}</span>`;
  } else if (state.modalMode === 'before') {
    hintEl.style.display = 'inline-flex';
    hintEl.textContent = 'Default AI · Abrupt state cut';
  } else if (state.modalMode === 'split') {
    hintEl.style.display = 'inline-flex';
    hintEl.textContent = 'Synced comparison';
  } else {
    hintEl.style.display = 'none';
  }

  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === state.modalMode);
  });

  if (state.modalMode === 'split') {
    const wrap = document.createElement('div');
    wrap.className = 'split-wrap';

    const topPane = document.createElement('div');
    topPane.className = 'split-pane';
    const topTarget = document.createElement('div');
    topTarget.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;';
    topPane.appendChild(topTarget);
    const topLbl = document.createElement('span');
    topLbl.className = 'split-label before';
    topLbl.textContent = 'BEFORE · Default AI';
    topPane.appendChild(topLbl);

    const botPane = document.createElement('div');
    botPane.className = 'split-pane';
    const botTarget = document.createElement('div');
    botTarget.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;';
    botPane.appendChild(botTarget);
    const botLbl = document.createElement('span');
    botLbl.className = 'split-label after';
    botLbl.textContent = 'AFTER · Continuity●';
    botPane.appendChild(botLbl);

    wrap.appendChild(topPane);
    wrap.appendChild(botPane);
    stage.appendChild(wrap);

    modalCleanups.push(scheduler.mount(pattern.id, topTarget, { alwaysActive: true, mode: 'before', lockedMode: true }));
    modalCleanups.push(scheduler.mount(pattern.id, botTarget, { alwaysActive: true, mode: 'after', lockedMode: true }));
  } else {
    modalCleanups.push(scheduler.mount(pattern.id, stage, { alwaysActive: true, mode: state.modalMode, lockedMode: true }));
  }
}

function openModal(id, mode = 'after') {
  const pattern = PATTERNS.find((p) => p.id === id);
  if (!pattern) return;
  closeSkillModal();
  state.modalId = id;
  state.modalMode = mode;
  state.modalPaused = false;
  scheduler.setPaused(false);

  const backdrop = document.getElementById('modal-backdrop');
  const pauseBtn = document.getElementById('modal-pause');
  pauseBtn.textContent = 'Pause';
  pauseBtn.classList.remove('active');

  document.getElementById('modal-meta').textContent = `SPECIMEN ${pattern.id} · ${getEditionLabel(pattern.edition).toUpperCase()}`;
  document.getElementById('modal-title').textContent = pattern.title;
  const zhEl = document.getElementById('modal-title-zh');
  zhEl.textContent = pattern.titleZh;
  zhEl.style.display = state.lang === 'zh' && pattern.titleZh ? 'block' : 'none';

  mountModalStage(pattern);
  renderModalContent();

  backdrop.classList.add('open');
  backdrop.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  if (!state.modalId) return;
  state.modalId = null;
  state.modalPaused = false;
  scheduler.setPaused(false);

  const backdrop = document.getElementById('modal-backdrop');
  backdrop.classList.remove('open');
  backdrop.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  unmountModalStages();
}

function stepModal(delta) {
  if (!state.modalId) return;
  const list = getFilteredPatterns();
  const idx = list.findIndex((p) => p.id === state.modalId);
  if (idx === -1) return;
  const next = list[(idx + delta + list.length) % list.length];
  openModal(next.id, state.modalMode);
}

function renderModalContent() {
  const pattern = PATTERNS.find((p) => p.id === state.modalId);
  if (!pattern) return;

  const body = document.getElementById('modal-body');
  const copyBtn = document.getElementById('modal-copy-btn');
  const hint = document.getElementById('modal-copy-hint');

  document.querySelectorAll('#modal-backdrop .modal-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === state.modalTab);
  });

  if (state.modalTab === 'prompt') {
    const prompt = state.lang === 'zh' ? pattern.promptZh : pattern.promptEn;
    body.innerHTML = `<div class="prompt-box"></div>`;
    body.querySelector('.prompt-box').textContent = prompt;
    copyBtn.textContent = state.lang === 'zh' ? 'Copy Prompt (中文)' : 'Copy Prompt (EN)';
    hint.textContent = 'Cursor · Claude Code · Antigravity';
  } else if (state.modalTab === 'code') {
    body.innerHTML = `<pre class="code-box"></pre>`;
    body.querySelector('.code-box').textContent = pattern.code;
    copyBtn.textContent = 'Copy Recipe';
    hint.textContent = 'Framework-agnostic transform / shader recipe';
  } else {
    body.innerHTML = `
      <div class="spec-list">
        <div class="spec-item"><span class="spec-key">SPECIMEN ID</span><span class="spec-val">${pattern.id}</span></div>
        <div class="spec-item"><span class="spec-key">EDITION</span><span class="spec-val">${getEditionLabel(pattern.edition)}</span></div>
        <div class="spec-item"><span class="spec-key">MOTION CURVE</span><span class="spec-val">${pattern.curve}</span></div>
        <div class="spec-item"><span class="spec-key">TIMING</span><span class="spec-val">${pattern.duration}</span></div>
        <div class="spec-item"><span class="spec-key">INTERACTION</span><span class="spec-val">${INTERACTIVE_HINTS[pattern.id] ? `Playable (${INTERACTIVE_HINTS[pattern.id]})` : 'Continuous 60fps'}</span></div>
      </div>
    `;
    copyBtn.textContent = state.lang === 'zh' ? 'Copy Prompt (中文)' : 'Copy Prompt (EN)';
    hint.textContent = 'Desktop: 2/3 mobile duration · Reduced motion: 150ms fade';
  }
}

/* ================= Install Skill Modal ================= */
function openSkillModal() {
  closeModal();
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
      <div class="skill-file-card">
        <div>
          <div style="font-family:var(--font-mono);font-size:12.5px;font-weight:600;color:var(--ink)">ui-continuity-craft/${state.lang === 'zh' ? 'SKILL.zh-CN.md' : 'SKILL.md'}</div>
          <div style="font-size:12px;color:var(--ink-muted);margin-top:3px">50 production continuity patterns · ${kb} KB · ${state.lang === 'zh' ? '中文规范版' : 'English Spec'}</div>
        </div>
        <button class="flat-btn" id="skill-copy-md" type="button">Copy SKILL.md</button>
      </div>
      <div class="prompt-box" style="max-height:240px;overflow-y:auto;font-family:var(--font-mono);font-size:12px"></div>
    `;
    body.querySelector('.prompt-box').textContent = md.slice(0, 1400) + '\n\n... (all 50 patterns included in download)';
    body.querySelector('#skill-copy-md').addEventListener('click', () => copyText(md, `SKILL.md (${state.lang.toUpperCase()})`));
  } else if (state.skillTab === 'cli') {
    const targets = [
      { key: 'antigravity', label: 'Agent Skills CLI & Google Antigravity' },
      { key: 'claude', label: 'Claude Code (.claude/skills)' },
      { key: 'cursor', label: 'Cursor Rules (.cursor/rules)' },
    ];
    body.innerHTML = targets.map((t) => `
      <div class="cli-block">
        <div class="cli-hdr">
          <span>${t.label}</span>
          <button class="cli-copy-mini" data-cli="${t.key}" type="button">Copy</button>
        </div>
        <pre class="cli-pre">${CLI_SNIPPETS[t.key]}</pre>
      </div>
    `).join('');
    body.querySelectorAll('.cli-copy-mini').forEach((btn) => {
      btn.addEventListener('click', () => copyText(CLI_SNIPPETS[btn.dataset.cli], `${btn.dataset.cli} install command`));
    });
  } else {
    const full = buildFullSkillPrompt(state.lang);
    body.innerHTML = `<div class="prompt-box" style="max-height:310px;overflow-y:auto"></div>`;
    body.querySelector('.prompt-box').textContent = full;
  }
}

function bindEvents() {
  const selectEdition = (ed) => {
    state.edition = ed;
    document.querySelectorAll('.index-tab').forEach((btn) => {
      const isAct = btn.dataset.edition === ed;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });
    positionIndexUnderline();
    renderGallery();
  };

  document.getElementById('wordmark').addEventListener('click', (e) => {
    e.preventDefault();
    selectEdition('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Top studio switches
  document.getElementById('btn-wall-theme').addEventListener('click', () => {
    state.wallDark = !state.wallDark;
    syncWallThemeUI();
  });

  document.getElementById('btn-wall-mode').addEventListener('click', () => {
    state.wallMode = state.wallMode === 'after' ? 'before' : 'after';
    syncWallModeUI();
    showToast(state.wallMode === 'before' ? 'Wall mode: Default AI (abrupt)' : 'Wall mode: Continuity● (60fps)');
  });

  const toggleSlowMo = () => {
    state.slowMo = !state.slowMo;
    syncSlowMoUI();
  };
  document.getElementById('btn-slowmo').addEventListener('click', toggleSlowMo);
  document.getElementById('modal-slowmo').addEventListener('click', toggleSlowMo);

  document.getElementById('btn-lang-toggle').addEventListener('click', () => {
    state.lang = state.lang === 'en' ? 'zh' : 'en';
    syncLangUI();
  });

  document.querySelectorAll('.lang-inline-btn[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.lang = btn.dataset.lang;
      syncLangUI();
    });
  });

  // Hero Curtain controls
  bindHeroCurtainDrag();
  document.querySelectorAll('.preset-row').forEach((btn) => {
    btn.addEventListener('click', () => mountHeroCurtain(btn.dataset.heroId));
  });
  document.getElementById('hero-inspect-btn').addEventListener('click', () => openModal(state.heroId, 'after'));
  document.getElementById('hero-split-btn').addEventListener('click', () => openModal(state.heroId, 'split'));

  // Edition index tabs
  document.querySelectorAll('.index-tab').forEach((btn) => {
    btn.addEventListener('click', () => selectEdition(btn.dataset.edition));
  });
  window.addEventListener('resize', positionIndexUnderline);

  // Skill modal
  document.getElementById('btn-install-skill').addEventListener('click', openSkillModal);
  document.getElementById('skill-close').addEventListener('click', closeSkillModal);
  document.getElementById('skill-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'skill-backdrop') closeSkillModal();
  });
  document.getElementById('skill-download-btn').addEventListener('click', downloadSkillFile);
  document.getElementById('skill-copy-all').addEventListener('click', () => {
    copyText(buildFullSkillPrompt(state.lang), `all 50 Continuity prompts (${state.lang.toUpperCase()})`);
  });
  document.querySelectorAll('.skill-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.skillTab = btn.dataset.skillTab;
      renderSkillModalBody();
    });
  });

  // Detail modal controls
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modal-backdrop') closeModal();
  });
  document.getElementById('modal-prev').addEventListener('click', () => stepModal(-1));
  document.getElementById('modal-next').addEventListener('click', () => stepModal(1));

  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pattern = PATTERNS.find((p) => p.id === state.modalId);
      if (!pattern) return;
      state.modalMode = btn.dataset.mode;
      mountModalStage(pattern);
    });
  });

  document.getElementById('modal-pause').addEventListener('click', () => {
    state.modalPaused = !state.modalPaused;
    scheduler.setPaused(state.modalPaused);
    const btn = document.getElementById('modal-pause');
    btn.textContent = state.modalPaused ? 'Play' : 'Pause';
    btn.classList.toggle('active', state.modalPaused);
  });

  document.querySelectorAll('#modal-backdrop .modal-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.modalTab = btn.dataset.tab;
      renderModalContent();
    });
  });

  document.getElementById('modal-copy-btn').addEventListener('click', () => {
    const pattern = PATTERNS.find((p) => p.id === state.modalId);
    if (!pattern) return;
    if (state.modalTab === 'code') {
      copyText(pattern.code, `${pattern.id} Core Recipe`);
    } else {
      const txt = state.lang === 'zh' ? pattern.promptZh : pattern.promptEn;
      copyText(txt, `${pattern.id} ${pattern.title} (${state.lang.toUpperCase()})`);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (state.skillOpen && e.key === 'Escape') {
      closeSkillModal();
      return;
    }
    if (!state.modalId) return;
    if (e.key === 'Escape') closeModal();
    else if (e.key === 'ArrowLeft') stepModal(-1);
    else if (e.key === 'ArrowRight') stepModal(1);
    else if (e.key === ' ' && document.activeElement?.tagName !== 'BUTTON') {
      e.preventDefault();
      document.getElementById('modal-pause').click();
    }
  });
}

renderShell();
bindEvents();
syncWallThemeUI();
syncWallModeUI();
syncLangUI();
mountHeroCurtain(state.heroId);
renderGallery();
requestAnimationFrame(positionIndexUnderline);
