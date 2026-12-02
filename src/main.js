import './styles/main.css';
import { EDITIONS, CHAPTERS, PATTERNS, buildFullSkillPrompt, buildSkillMarkdown, CLI_SNIPPETS } from './data/catalog.js';
import { INTERACTIVE_HINTS } from './demos/math.js';
import { DemoScheduler } from './demos/registry.js';

const CURATED_HANDS = [
  ['1.1', '8.2', '5.1', '6.1', '8.1'],
  ['3.4', '2.2', '5.2', '6.4', '1.8'],
  ['4.1', '3.2', '5.4', '7.1', '8.3'],
  ['2.1', '3.6', '5.6', '6.2', '8.5'],
  ['5.3', '7.6', '6.6', '1.7', '8.6'],
];

const state = {
  edition: 'all',
  lang: 'en',        // 'en' | 'zh'
  wallDark: false,   // false = Warm Paper, true = Studio Obsidian
  wallMode: 'after', // 'after' (Continuity) | 'before' (Default AI)
  slowMo: false,
  handIndex: 0,
  modalId: null,
  modalTab: 'prompt',
  modalMode: 'after', // 'after' | 'before' | 'curtain'
  modalPaused: false,
  skillOpen: false,
  skillTab: 'download',
};

const scheduler = new DemoScheduler();
let deckCleanups = [];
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
    <div class="hero-canvas" id="top">
      <header class="top-nav">
        <a class="brand-wordmark" id="wordmark" href="#top" aria-label="Continuity Home">
          <span class="brand-slash">/</span><span>continuity</span>
        </a>
        <nav class="nav-links" aria-label="Primary">
          <a class="nav-link" href="#archive">Archive (50)</a>
          <button class="nav-link" id="nav-compare" type="button">Before / After</button>
          <button class="nav-link" id="nav-skill" type="button">SKILL.md</button>
        </nav>
        <div class="nav-right">
          <button class="nav-pill" id="btn-lang" type="button">
            <span id="lbl-lang">EN / 中文</span>
          </button>
          <button class="nav-pill solid" id="btn-install-skill" type="button">
            <span>Install Skill</span>
          </button>
        </div>
      </header>

      <section class="hero-center">
        <h1 class="hero-headline">
          <span class="hero-the">The</span>motion skill<br />that ends AI slop.
        </h1>
        <p class="hero-sub">
          50 live 60fps UI continuity specimens for Claude Code, Cursor, Codex, and Antigravity. One line to install.
        </p>
        <p class="hero-sub-zh">
          50 个去 AI 味的纯代码 60fps 交互动效标本 · 支持点击试玩、Before/After 实时对比与中英文 AI Prompt 一键复制
        </p>

        <button class="cli-pill" id="btn-copy-cli" type="button" title="Copy install command">
          <span class="cli-cmd">
            <span class="cli-dollar">$</span>
            <span>npx skills add continuity-craft -g</span>
          </span>
          <span class="cli-copy-icon" aria-hidden="true">⧉</span>
        </button>
      </section>

      <section class="deck-stage" aria-label="Featured live studies deck">
        <div class="deck-fan" id="deck-fan"></div>
        <div class="deck-actions-row">
          <span class="deck-hint">Live WebGL2, Canvas &amp; CSS running natively — click any card to inspect or copy prompt</span>
          <button class="deal-btn" id="btn-deal-again" type="button">
            <span>↺</span><span>Deal again</span>
          </button>
        </div>
      </section>
    </div>

    <main class="archive-shell" id="archive">
      <div class="filmstrip-nav">
        <div class="edition-pills" id="edition-pills" role="tablist" aria-label="Filter by edition">
          ${EDITIONS.map((ed) => `
            <button
              class="ed-tab${ed.id === state.edition ? ' active' : ''}"
              data-edition="${ed.id}"
              role="tab"
              aria-selected="${ed.id === state.edition ? 'true' : 'false'}"
              type="button"
            >${ed.label}</button>
          `).join('')}
        </div>
        <span class="archive-count" id="archive-count">50 studies · 8 chapters</span>
      </div>

      <section class="chapters-stack" id="chapters-stack" aria-live="polite"></section>
    </main>

    <footer class="site-footer">
      <span>/ continuity — 50 Live Studies in Interface Motion · Editions 1.0–8.0</span>
      <span>Zero video loops · Pure WebGL2, Canvas 2D, SVG &amp; CSS</span>
    </footer>

    <!-- Floating Bottom Studio Dock (Basement-inspired) -->
    <aside class="studio-dock" aria-label="Global studio controls">
      <div class="dock-seg" role="group" aria-label="Motion fidelity">
        <button class="dock-btn vermilion active" id="dock-after" type="button">Continuity</button>
        <button class="dock-btn" id="dock-before" type="button">Default AI</button>
      </div>
      <div class="dock-sep"></div>
      <button class="dock-btn" id="dock-slowmo" type="button">0.3×</button>
      <div class="dock-sep"></div>
      <button class="dock-btn" id="dock-theme" type="button" title="Toggle Paper / Obsidian">☾ Dark</button>
    </aside>

    <!-- Detail Lightbox Modal -->
    <div class="modal-backdrop" id="modal-backdrop" aria-hidden="true" role="dialog" aria-modal="true">
      <div class="modal-shell" id="modal-shell">
        <div class="modal-stage-col">
          <div class="modal-stage-top">
            <div class="pill-switch" role="group" aria-label="Comparison Mode">
              <button class="pill-switch-btn active" data-mode="after" type="button">Continuity</button>
              <button class="pill-switch-btn" data-mode="before" type="button">Default AI</button>
              <button class="pill-switch-btn" data-mode="curtain" type="button">Wipe Curtain</button>
            </div>
            <span id="modal-interactive-hint" style="font-size:12px;color:var(--ink-muted);display:none"></span>
          </div>
          <div class="modal-stage-area theme-white" id="modal-stage"></div>
          <div class="modal-stage-bar">
            <div style="display:flex;align-items:center;gap:8px">
              <button class="nav-pill" id="modal-pause" type="button">Pause</button>
              <button class="nav-pill" id="modal-slowmo" type="button">0.3× Slow</button>
            </div>
            <div style="display:flex;align-items:center;gap:8px">
              <button class="nav-pill" id="modal-prev" type="button">← Prev</button>
              <button class="nav-pill" id="modal-next" type="button">Next →</button>
            </div>
          </div>
        </div>

        <div class="modal-info-col">
          <div class="modal-info-hdr">
            <div>
              <div id="modal-meta" style="font-family:var(--font-mono);font-size:11px;color:var(--ink-faint);margin-bottom:4px"></div>
              <h2 id="modal-title" style="font-family:var(--font-serif);font-size:30px;font-weight:400;line-height:1.05"></h2>
              <div id="modal-title-zh" style="font-size:13px;color:var(--ink-muted);margin-top:4px;display:none"></div>
            </div>
            <button class="modal-close" id="modal-close" type="button" aria-label="Close modal">✕</button>
          </div>

          <div class="modal-tabs">
            <div class="pill-switch" role="tablist">
              <button class="pill-switch-btn modal-tab active" data-tab="prompt" type="button">AI Prompt</button>
              <button class="pill-switch-btn modal-tab" data-tab="code" type="button">Core Recipe</button>
              <button class="pill-switch-btn modal-tab" data-tab="specs" type="button">Specs</button>
            </div>
            <div class="pill-switch" role="group" aria-label="Prompt Language">
              <button class="pill-switch-btn lang-btn active" data-lang="en" type="button">EN</button>
              <button class="pill-switch-btn lang-btn" data-lang="zh" type="button">中文</button>
            </div>
          </div>

          <div class="modal-body" id="modal-body"></div>

          <div class="copy-bar">
            <span id="modal-copy-hint" style="font-size:12px;color:var(--ink-muted)">Paste into Cursor, Claude Code, or Antigravity</span>
            <button class="nav-pill solid" id="modal-copy-btn" type="button">Copy Prompt</button>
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
            <h2 style="font-family:var(--font-serif);font-size:28px;font-weight:400">Install Continuity Skill</h2>
          </div>
          <button class="modal-close" id="skill-close" type="button" aria-label="Close skill modal">✕</button>
        </div>

        <div class="modal-tabs">
          <div class="pill-switch" role="tablist">
            <button class="pill-switch-btn skill-tab active" data-skill-tab="download" type="button">SKILL.md</button>
            <button class="pill-switch-btn skill-tab" data-skill-tab="cli" type="button">CLI Setup</button>
            <button class="pill-switch-btn skill-tab" data-skill-tab="raw" type="button">Raw Prompt</button>
          </div>
          <div class="pill-switch" role="group" aria-label="Skill Language">
            <button class="pill-switch-btn lang-btn active" data-lang="en" type="button">EN</button>
            <button class="pill-switch-btn lang-btn" data-lang="zh" type="button">中文</button>
          </div>
        </div>

        <div class="modal-body" id="skill-body"></div>

        <div class="copy-bar">
          <span style="font-size:12px;color:var(--ink-muted)">Claude Code · Cursor · Codex · Antigravity</span>
          <div style="display:flex;gap:8px">
            <button class="nav-pill" id="skill-copy-all" type="button">Copy All 50</button>
            <button class="nav-pill solid" id="skill-download-btn" type="button">Download SKILL.md</button>
          </div>
        </div>
      </div>
    </div>

    <div class="site-toast" id="site-toast" role="status" aria-live="polite"></div>
  `;
}

/* ================= Live 5-Card Fanned Hero Deck ("Deal Again") ================= */
function dealHeroDeck(animate = false) {
  deckCleanups.forEach((fn) => fn());
  deckCleanups = [];

  const fan = document.getElementById('deck-fan');
  const ids = CURATED_HANDS[state.handIndex % CURATED_HANDS.length];
  fan.innerHTML = '';

  ids.forEach((id, slot) => {
    const p = PATTERNS.find((x) => x.id === id);
    if (!p) return;

    const card = document.createElement('article');
    card.className = `deck-card${animate ? ' dealing' : ''}`;
    card.dataset.slot = String(slot);
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${p.id} ${p.title}`);

    const stage = document.createElement('div');
    stage.className = `deck-stage-inner ${p.theme === 'dark' ? 'theme-dark' : 'theme-white'}`;

    const cap = document.createElement('div');
    cap.className = 'deck-caption';
    cap.innerHTML = `
      <div class="deck-cap-left">
        <span class="deck-cap-id">${p.id}</span>
        <span class="deck-cap-title">${p.title}</span>
      </div>
    `;

    card.appendChild(stage);
    card.appendChild(cap);

    card.addEventListener('click', (e) => {
      if (e.target.closest('[data-interactive="true"]')) return;
      openModal(p.id, state.wallMode);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openModal(p.id, state.wallMode);
      }
    });

    fan.appendChild(card);

    const cleanup = scheduler.mount(p.id, stage, { alwaysActive: true, mode: state.wallMode, lockedMode: false });
    deckCleanups.push(cleanup);

    if (animate) {
      setTimeout(() => card.classList.remove('dealing'), 30 + slot * 55);
    }
  });
}

/* ================= BUCK × Rauno Asymmetric Editorial Gallery ================= */
function createWorkPiece(p) {
  const piece = document.createElement('article');
  piece.className = 'work-piece';
  piece.tabIndex = 0;
  piece.setAttribute('role', 'button');
  piece.setAttribute('aria-label', `${p.id} ${p.title}`);

  const frame = document.createElement('div');
  frame.className = `work-frame ${p.theme === 'dark' ? 'theme-dark' : 'theme-white'}`;

  const cap = document.createElement('div');
  cap.className = 'work-caption';
  cap.innerHTML = `
    <div class="work-meta-left">
      <span class="work-id">${p.id}</span>
      <h3 class="work-title">${p.title}</h3>
      <span class="work-title-zh">${p.titleZh}</span>
    </div>
    <span class="work-open-cue">Inspect →</span>
  `;

  piece.appendChild(frame);
  piece.appendChild(cap);

  piece.addEventListener('click', (e) => {
    if (e.target.closest('[data-interactive="true"]')) return;
    openModal(p.id, state.wallMode);
  });
  piece.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openModal(p.id, state.wallMode);
    }
  });

  const cleanup = scheduler.mount(p.id, frame, { alwaysActive: false, mode: state.wallMode, lockedMode: false });
  cardCleanups.push(cleanup);

  const hint = INTERACTIVE_HINTS[p.id];
  if (hint) {
    const pill = document.createElement('div');
    pill.className = 'work-play-pill';
    pill.innerHTML = `<span class="play-dot"></span><span>${hint}</span>`;
    frame.appendChild(pill);
  }

  return piece;
}

function renderGallery() {
  cardCleanups.forEach((fn) => fn());
  cardCleanups = [];

  const stack = document.getElementById('chapters-stack');
  const countEl = document.getElementById('archive-count');
  const list = getFilteredPatterns();
  const activeChapters = state.edition === 'all'
    ? CHAPTERS
    : CHAPTERS.filter((c) => c.id === state.edition);

  countEl.textContent = state.edition === 'all'
    ? `${list.length} studies · 8 chapters`
    : `${list.length} studies · ${getEditionLabel(state.edition)}`;

  stack.innerHTML = '';
  const frag = document.createDocumentFragment();

  activeChapters.forEach((ch) => {
    const items = list.filter((p) => p.edition === ch.id);
    if (!items.length) return;

    const section = document.createElement('section');
    section.className = 'editorial-chapter';

    const head = document.createElement('div');
    head.className = 'chapter-head';
    head.innerHTML = `
      <div class="chapter-head-left">
        <span class="chapter-num">${ch.num}</span>
        <h2 class="chapter-serif">${ch.title}</h2>
        <span class="chapter-zh">${ch.titleZh}</span>
      </div>
      <p class="chapter-thesis" data-chapter="${ch.id}">${state.lang === 'zh' ? ch.thesisZh : ch.thesis}</p>
    `;

    const rows = document.createElement('div');
    rows.className = 'editorial-rows';

    // Pair into alternating BUCK-style asymmetric editorial rows (1.48fr : 1fr, 1fr : 1.48fr, even-2)
    const rowClasses = ['asym-left', 'asym-right', 'even-2', 'asym-left'];
    for (let i = 0; i < items.length; i += 2) {
      const row = document.createElement('div');
      const pair = items.slice(i, i + 2);
      row.className = `editorial-row ${rowClasses[(i / 2) % rowClasses.length]}`;
      pair.forEach((p) => row.appendChild(createWorkPiece(p)));
      rows.appendChild(row);
    }

    section.appendChild(head);
    section.appendChild(rows);
    frag.appendChild(section);
  });

  stack.appendChild(frag);
}

/* ================= State Sync ================= */
function syncLangUI() {
  document.body.classList.toggle('lang-zh', state.lang === 'zh');
  document.getElementById('lbl-lang').textContent = state.lang === 'zh' ? '中文' : 'EN / 中文';
  document.querySelectorAll('.lang-btn[data-lang]').forEach((btn) => {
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
  const btn = document.getElementById('dock-theme');
  if (btn) btn.textContent = state.wallDark ? '☀ Paper' : '☾ Dark';
}

function syncWallModeUI() {
  const isBefore = state.wallMode === 'before';
  document.getElementById('dock-after')?.classList.toggle('active', !isBefore);
  document.getElementById('dock-before')?.classList.toggle('active', isBefore);
  scheduler.setWallMode(state.wallMode);
}

function syncSlowMoUI() {
  document.getElementById('dock-slowmo')?.classList.toggle('active', state.slowMo);
  const modBtn = document.getElementById('modal-slowmo');
  if (modBtn) modBtn.classList.toggle('solid', state.slowMo);
  scheduler.setSlowMo(state.slowMo);
}

/* ================= Detail Lightbox Modal ================= */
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
    hintEl.innerHTML = `<span class="play-dot"></span><span>${hint}</span>`;
  } else if (state.modalMode === 'before') {
    hintEl.style.display = 'inline-flex';
    hintEl.textContent = 'Default AI · Abrupt state cut';
  } else if (state.modalMode === 'curtain') {
    hintEl.style.display = 'inline-flex';
    hintEl.textContent = 'Drag divider to wipe';
  } else {
    hintEl.style.display = 'none';
  }

  document.querySelectorAll('#modal-backdrop [data-mode]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === state.modalMode);
  });

  if (state.modalMode === 'curtain') {
    const wrap = document.createElement('div');
    wrap.className = 'curtain-wrap';
    wrap.innerHTML = `
      <div class="curtain-layer after"></div>
      <div class="curtain-layer before"></div>
      <span class="curtain-tag left">BEFORE · Default AI</span>
      <span class="curtain-tag right">AFTER · Continuity</span>
      <div class="curtain-line"><div class="curtain-knob">‹›</div></div>
    `;
    stage.appendChild(wrap);

    let dragging = false;
    const setWipe = (clientX) => {
      const r = wrap.getBoundingClientRect();
      if (r.width <= 0) return;
      const pct = Math.max(8, Math.min(92, ((clientX - r.left) / r.width) * 100));
      wrap.style.setProperty('--wipe', `${pct.toFixed(2)}%`);
    };
    wrap.addEventListener('pointerdown', (e) => { dragging = true; wrap.setPointerCapture(e.pointerId); setWipe(e.clientX); });
    wrap.addEventListener('pointermove', (e) => { if (dragging) setWipe(e.clientX); });
    wrap.addEventListener('pointerup', () => { dragging = false; });

    modalCleanups.push(scheduler.mount(pattern.id, wrap.querySelector('.after'), { alwaysActive: true, mode: 'after', lockedMode: true }));
    modalCleanups.push(scheduler.mount(pattern.id, wrap.querySelector('.before'), { alwaysActive: true, mode: 'before', lockedMode: true }));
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
  pauseBtn.classList.remove('solid');

  document.getElementById('modal-meta').textContent = `STUDY ${pattern.id} · ${getEditionLabel(pattern.edition).toUpperCase()}`;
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
    hint.textContent = 'Paste into Cursor, Claude Code, or Antigravity';
  } else if (state.modalTab === 'code') {
    body.innerHTML = `<pre class="code-box"></pre>`;
    body.querySelector('.code-box').textContent = pattern.code;
    copyBtn.textContent = 'Copy Core Recipe';
    hint.textContent = 'Framework-agnostic transform / shader recipe';
  } else {
    body.innerHTML = `
      <div class="spec-list">
        <div class="spec-item"><span class="spec-key">Study ID</span><span class="spec-val">${pattern.id}</span></div>
        <div class="spec-item"><span class="spec-key">Edition</span><span class="spec-val">${getEditionLabel(pattern.edition)}</span></div>
        <div class="spec-item"><span class="spec-key">Motion Curve</span><span class="spec-val">${pattern.curve}</span></div>
        <div class="spec-item"><span class="spec-key">Nominal Timing</span><span class="spec-val">${pattern.duration}</span></div>
        <div class="spec-item"><span class="spec-key">Interactive</span><span class="spec-val">${INTERACTIVE_HINTS[pattern.id] ? INTERACTIVE_HINTS[pattern.id] : 'Continuous 60fps'}</span></div>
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
        <button class="nav-pill" id="skill-copy-md" type="button">Copy SKILL.md</button>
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
      btn.addEventListener('click', () => copyText(CLI_SNIPPETS[btn.dataset.cli], `${btn.dataset.cli} command`));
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
    document.querySelectorAll('.ed-tab').forEach((btn) => {
      const isAct = btn.dataset.edition === ed;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });
    renderGallery();
  };

  document.getElementById('wordmark').addEventListener('click', (e) => {
    e.preventDefault();
    selectEdition('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Hero CLI copy + Deal again
  document.getElementById('btn-copy-cli').addEventListener('click', () => {
    copyText('npx skills add continuity-craft -g', 'install command');
  });
  document.getElementById('btn-deal-again').addEventListener('click', () => {
    state.handIndex = (state.handIndex + 1) % CURATED_HANDS.length;
    dealHeroDeck(true);
  });

  // Top nav actions
  document.getElementById('nav-compare').addEventListener('click', () => openModal('5.1', 'curtain'));
  document.getElementById('nav-skill').addEventListener('click', openSkillModal);
  document.getElementById('btn-install-skill').addEventListener('click', openSkillModal);
  document.getElementById('btn-lang').addEventListener('click', () => {
    state.lang = state.lang === 'en' ? 'zh' : 'en';
    syncLangUI();
  });

  // Floating Basement Dock controls
  document.getElementById('dock-after').addEventListener('click', () => {
    state.wallMode = 'after';
    syncWallModeUI();
  });
  document.getElementById('dock-before').addEventListener('click', () => {
    state.wallMode = 'before';
    syncWallModeUI();
    showToast('Wall switched to Default AI (abrupt transitions)');
  });
  const toggleSlowMo = () => {
    state.slowMo = !state.slowMo;
    syncSlowMoUI();
  };
  document.getElementById('dock-slowmo').addEventListener('click', toggleSlowMo);
  document.getElementById('modal-slowmo').addEventListener('click', toggleSlowMo);
  document.getElementById('dock-theme').addEventListener('click', () => {
    state.wallDark = !state.wallDark;
    syncWallThemeUI();
  });

  // Edition filter
  document.querySelectorAll('.ed-tab').forEach((btn) => {
    btn.addEventListener('click', () => selectEdition(btn.dataset.edition));
  });

  // Language inside modals
  document.querySelectorAll('.lang-btn[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.lang = btn.dataset.lang;
      syncLangUI();
    });
  });

  // Skill modal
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

  // Detail modal
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modal-backdrop') closeModal();
  });
  document.getElementById('modal-prev').addEventListener('click', () => stepModal(-1));
  document.getElementById('modal-next').addEventListener('click', () => stepModal(1));
  document.querySelectorAll('#modal-backdrop [data-mode]').forEach((btn) => {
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
    btn.classList.toggle('solid', state.modalPaused);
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
    if (state.modalTab === 'code') copyText(pattern.code, `${pattern.id} Core Recipe`);
    else copyText(state.lang === 'zh' ? pattern.promptZh : pattern.promptEn, `${pattern.id} ${pattern.title}`);
  });

  window.addEventListener('keydown', (e) => {
    if (state.skillOpen && e.key === 'Escape') { closeSkillModal(); return; }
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
dealHeroDeck(false);
renderGallery();
