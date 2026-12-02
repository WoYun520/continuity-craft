import './styles/main.css';
import { EDITIONS, PATTERNS, buildFullSkillPrompt, buildSkillMarkdown, CLI_SNIPPETS } from './data/catalog.js';
import { INTERACTIVE_HINTS } from './demos/math.js';
import { DemoScheduler } from './demos/registry.js';

const state = {
  edition: 'all',
  lang: 'en', // 'en' | 'zh'
  slowMo: false,
  modalId: null,
  modalTab: 'prompt', // 'prompt' | 'code' | 'specs'
  modalMode: 'after', // 'after' | 'before' | 'split'
  modalPaused: false,
  skillOpen: false,
  skillTab: 'download', // 'download' | 'cli' | 'raw'
};

const scheduler = new DemoScheduler();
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
  a.download = 'SKILL.md';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast(`Downloaded SKILL.md (${state.lang.toUpperCase()})`);
}

function renderShell() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <header class="site-header" id="site-header">
      <div class="header-inner">
        <a class="wordmark" id="wordmark" href="#top" aria-label="Continuity Craft Home">
          <span>Continuity</span><span class="wordmark-dot"></span>
        </a>
        <div class="header-controls">
          <button class="ctrl-pill" id="btn-slowmo" type="button" aria-pressed="false">
            <span>0.3×<span class="hide-sm"> Slow-Mo</span></span>
          </button>
          <div class="lang-switch" role="group" aria-label="Prompt Language">
            <button class="lang-btn active" data-lang="en" type="button">EN</button>
            <button class="lang-btn" data-lang="zh" type="button">中文</button>
          </div>
          <button class="ctrl-pill primary" id="btn-install-skill" type="button">
            <span>Install Skill</span>
          </button>
        </div>
      </div>
    </header>

    <main class="main-container" id="top">
      <section class="masthead">
        <h1>50 studies in interface continuity.</h1>
        <p class="masthead-sub">
          A living reference archive spanning spatial transitions, tactile physics, real-time WebGL2 optics,
          acoustic telemetry, and industrial hardware — play directly with interactive studies, compare Default AI vs. Continuity, and install the full 50-pattern Skill.
        </p>

        <div class="filter-scroll">
          <div class="filter-bar" id="filter-bar" role="tablist" aria-label="Filter by edition">
            <div class="filter-capsule" id="filter-capsule"></div>
            ${EDITIONS.map((ed) => `
              <button
                class="filter-tab${ed.id === state.edition ? ' active' : ''}"
                data-edition="${ed.id}"
                role="tab"
                aria-selected="${ed.id === state.edition ? 'true' : 'false'}"
                type="button"
              >${ed.label}</button>
            `).join('')}
          </div>
        </div>

        <div class="filter-meta">
          <span id="filter-count">Showing 50 studies · 13 interactive playgrounds</span>
          <button class="compare-trigger" id="btn-compare-hero" type="button">
            <span class="interactive-dot"></span>
            <span>Compare: Default AI vs. Continuity</span>
          </button>
        </div>
      </section>

      <section class="gallery-grid" id="gallery-grid" aria-live="polite"></section>
    </main>

    <footer class="site-footer">
      <span>Continuity● — Interface Motion &amp; Craft Archive · Editions 1.0–8.0</span>
      <span>Pure native WebGL2, Canvas, SVG &amp; CSS · Zero video loops</span>
    </footer>

    <!-- Detail Lightbox Modal -->
    <div class="modal-backdrop" id="modal-backdrop" aria-hidden="true" role="dialog" aria-modal="true">
      <div class="modal-shell" id="modal-shell">
        <div class="modal-stage-col">
          <div class="modal-stage-top">
            <div class="mode-switch" role="group" aria-label="Comparison Mode">
              <button class="mode-btn active" data-mode="after" type="button">Continuity●</button>
              <button class="mode-btn" data-mode="before" type="button">Default AI</button>
              <button class="mode-btn" data-mode="split" type="button">Split Compare</button>
            </div>
            <span id="modal-interactive-hint" style="font-size:12px;color:var(--ink-muted);display:none"></span>
          </div>
          <div class="modal-stage-area theme-white" id="modal-stage"></div>
          <div class="modal-stage-bar">
            <div style="display:flex;align-items:center;gap:8px">
              <button class="ctrl-pill" id="modal-pause" type="button">Pause</button>
              <button class="ctrl-pill" id="modal-slowmo" type="button">0.3× Slow-Mo</button>
            </div>
            <div style="display:flex;align-items:center;gap:8px">
              <button class="ctrl-pill" id="modal-prev" type="button">← Prev</button>
              <button class="ctrl-pill" id="modal-next" type="button">Next →</button>
            </div>
          </div>
        </div>

        <div class="modal-info-col">
          <div class="modal-info-hdr">
            <div>
              <div id="modal-meta" style="font-size:12px;font-weight:500;color:var(--ink-muted);margin-bottom:3px"></div>
              <h2 id="modal-title" style="font-size:22px;font-weight:600;letter-spacing:-0.025em;line-height:1.15"></h2>
            </div>
            <button class="modal-close" id="modal-close" type="button" aria-label="Close modal">✕</button>
          </div>

          <div class="modal-tabs">
            <div class="modal-tab-group" role="tablist">
              <button class="modal-tab active" data-tab="prompt" type="button">AI Prompt</button>
              <button class="modal-tab" data-tab="code" type="button">Core Recipe</button>
              <button class="modal-tab" data-tab="specs" type="button">Specs</button>
            </div>
            <div class="lang-switch" id="modal-lang-switch" role="group" aria-label="Modal Prompt Language">
              <button class="lang-btn active" data-lang="en" type="button">EN</button>
              <button class="lang-btn" data-lang="zh" type="button">中文</button>
            </div>
          </div>

          <div class="modal-body" id="modal-body"></div>

          <div class="copy-bar">
            <span id="modal-copy-hint" style="font-size:12px;color:var(--ink-muted)">Paste into Cursor, Claude Code, or Antigravity</span>
            <button class="ctrl-pill primary" id="modal-copy-btn" type="button">Copy Prompt</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Install Skill Modal -->
    <div class="modal-backdrop" id="skill-backdrop" aria-hidden="true" role="dialog" aria-modal="true">
      <div class="skill-shell" id="skill-shell">
        <div class="modal-info-hdr">
          <div>
            <div style="font-size:12px;font-weight:500;color:var(--ink-muted);margin-bottom:3px">Agent Skill · Editions 1.0–8.0 (50 Patterns)</div>
            <h2 style="font-size:21px;font-weight:600;letter-spacing:-0.025em">Install Continuity Skill</h2>
          </div>
          <button class="modal-close" id="skill-close" type="button" aria-label="Close skill modal">✕</button>
        </div>

        <div class="modal-tabs">
          <div class="modal-tab-group" role="tablist">
            <button class="modal-tab skill-tab active" data-skill-tab="download" type="button">SKILL.md File</button>
            <button class="modal-tab skill-tab" data-skill-tab="cli" type="button">CLI Setup</button>
            <button class="modal-tab skill-tab" data-skill-tab="raw" type="button">Raw Prompt</button>
          </div>
          <div class="lang-switch" role="group" aria-label="Skill Prompt Language">
            <button class="lang-btn active" data-lang="en" type="button">EN</button>
            <button class="lang-btn" data-lang="zh" type="button">中文</button>
          </div>
        </div>

        <div class="modal-body" id="skill-body"></div>

        <div class="copy-bar">
          <span style="font-size:12px;color:var(--ink-muted)">Compatible with Antigravity, Claude Code &amp; Cursor</span>
          <div style="display:flex;gap:8px">
            <button class="ctrl-pill" id="skill-copy-all" type="button">Copy All 50</button>
            <button class="ctrl-pill primary" id="skill-download-btn" type="button">Download SKILL.md</button>
          </div>
        </div>
      </div>
    </div>

    <div class="site-toast" id="site-toast" role="status" aria-live="polite"></div>
  `;
}

function positionFilterCapsule() {
  const bar = document.getElementById('filter-bar');
  const cap = document.getElementById('filter-capsule');
  const active = bar?.querySelector('.filter-tab.active');
  if (!cap || !active) return;
  cap.style.left = `${active.offsetLeft}px`;
  cap.style.width = `${active.offsetWidth}px`;
}

function syncLangButtons() {
  document.querySelectorAll('.lang-btn[data-lang]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === state.lang);
  });
  if (state.modalId) renderModalContent();
  if (state.skillOpen) renderSkillModalBody();
}

function syncSlowMoButtons() {
  const hdrBtn = document.getElementById('btn-slowmo');
  const modBtn = document.getElementById('modal-slowmo');
  [hdrBtn, modBtn].forEach((btn) => {
    if (!btn) return;
    btn.classList.toggle('active', state.slowMo);
    btn.setAttribute('aria-pressed', String(state.slowMo));
  });
  scheduler.setSlowMo(state.slowMo);
}

function renderGallery() {
  cardCleanups.forEach((fn) => fn());
  cardCleanups = [];

  const grid = document.getElementById('gallery-grid');
  const countEl = document.getElementById('filter-count');
  const list = getFilteredPatterns();
  const interactiveCount = list.filter((p) => INTERACTIVE_HINTS[p.id]).length;

  countEl.textContent = `Showing ${list.length} ${list.length === 1 ? 'study' : 'studies'}${interactiveCount ? ` · ${interactiveCount} interactive` : ''}`;
  grid.innerHTML = '';

  const frag = document.createDocumentFragment();
  list.forEach((p) => {
    const card = document.createElement('article');
    card.className = 'study-card';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${p.id} ${p.title}`);

    const stage = document.createElement('div');
    stage.className = `study-stage ${p.theme === 'dark' ? 'theme-dark' : 'theme-white'}`;

    const hint = INTERACTIVE_HINTS[p.id];
    const footer = document.createElement('div');
    footer.className = 'study-footer';
    footer.innerHTML = `
      <div class="study-title-group">
        <span class="study-id">${p.id}</span>
        <h2 class="study-title">${p.title}</h2>
      </div>
      <span class="study-action">Inspect →</span>
    `;

    card.appendChild(stage);
    card.appendChild(footer);

    card.addEventListener('click', (e) => {
      if (e.target.closest('[data-interactive="true"]')) return;
      openModal(p.id, 'after');
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openModal(p.id, 'after');
      }
    });

    frag.appendChild(card);

    const cleanup = scheduler.mount(p.id, stage, { alwaysActive: false, mode: 'after' });
    cardCleanups.push(cleanup);

    if (hint) {
      const badge = document.createElement('div');
      badge.className = 'interactive-badge';
      badge.innerHTML = `<span class="interactive-dot"></span><span>${hint}</span>`;
      stage.appendChild(badge);
    }
  });

  grid.appendChild(frag);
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
    hintEl.innerHTML = `<span class="interactive-dot"></span><span>Interactive · ${hint}</span>`;
  } else if (state.modalMode === 'before') {
    hintEl.style.display = 'inline-flex';
    hintEl.textContent = 'Default AI · Abrupt state cut';
  } else if (state.modalMode === 'split') {
    hintEl.style.display = 'inline-flex';
    hintEl.textContent = 'Synced side-by-side';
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

    modalCleanups.push(scheduler.mount(pattern.id, topTarget, { alwaysActive: true, mode: 'before' }));
    modalCleanups.push(scheduler.mount(pattern.id, botTarget, { alwaysActive: true, mode: 'after' }));
  } else {
    modalCleanups.push(scheduler.mount(pattern.id, stage, { alwaysActive: true, mode: state.modalMode }));
  }
}

function openModal(id, mode = state.modalMode || 'after') {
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

  document.getElementById('modal-meta').textContent = `Study ${pattern.id} · ${getEditionLabel(pattern.edition)}`;
  document.getElementById('modal-title').textContent = pattern.title;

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
    hint.textContent = 'Paste directly into Cursor, Claude Code, or Antigravity';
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
        <div class="spec-item"><span class="spec-key">Interactive Mode</span><span class="spec-val">${INTERACTIVE_HINTS[pattern.id] ? `Yes (${INTERACTIVE_HINTS[pattern.id]})` : 'Continuous 60fps loop'}</span></div>
        <div class="spec-item"><span class="spec-key">Stage Surface</span><span class="spec-val">${pattern.theme === 'dark' ? 'Velvet Obsidian (#0A0A0D)' : 'Gallery White (#FAFAF8)'}</span></div>
      </div>
    `;
    copyBtn.textContent = state.lang === 'zh' ? 'Copy Prompt (中文)' : 'Copy Prompt (EN)';
    hint.textContent = 'Desktop target: 2/3 mobile duration · Reduced motion: 150ms fade';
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
          <div style="font-family:var(--font-mono);font-size:13px;font-weight:600;color:var(--ink)">ui-continuity-craft/SKILL.md</div>
          <div style="font-size:12px;color:var(--ink-muted);margin-top:3px">50 production continuity patterns · ${kb} KB · ${state.lang === 'zh' ? '中文规范版' : 'English Spec'}</div>
        </div>
        <button class="ctrl-pill" id="skill-copy-md" type="button">Copy SKILL.md</button>
      </div>
      <div class="prompt-box" style="max-height:240px;overflow-y:auto;font-family:var(--font-mono);font-size:12px"></div>
    `;
    body.querySelector('.prompt-box').textContent = md.slice(0, 1400) + '\n\n... (all 50 patterns included in download)';
    body.querySelector('#skill-copy-md').addEventListener('click', () => copyText(md, `SKILL.md (${state.lang.toUpperCase()})`));
  } else if (state.skillTab === 'cli') {
    const targets = [
      { key: 'antigravity', label: 'Google Antigravity (Global Skill)' },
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
  window.addEventListener('scroll', () => {
    document.getElementById('site-header')?.classList.toggle('scrolled', window.scrollY > 8);
  }, { passive: true });

  const selectEdition = (ed) => {
    state.edition = ed;
    document.querySelectorAll('.filter-tab').forEach((btn) => {
      const isAct = btn.dataset.edition === ed;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });
    positionFilterCapsule();
    renderGallery();
  };

  document.getElementById('wordmark').addEventListener('click', (e) => {
    e.preventDefault();
    selectEdition('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  const toggleSlowMo = () => {
    state.slowMo = !state.slowMo;
    syncSlowMoButtons();
  };
  document.getElementById('btn-slowmo').addEventListener('click', toggleSlowMo);
  document.getElementById('modal-slowmo').addEventListener('click', toggleSlowMo);

  document.querySelectorAll('.lang-btn[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.lang = btn.dataset.lang;
      syncLangButtons();
    });
  });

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

  // Hero Before/After Split Compare shortcut
  document.getElementById('btn-compare-hero').addEventListener('click', () => {
    const list = getFilteredPatterns();
    const target = state.edition === 'all' ? '5.1' : (list[0]?.id || '1.1');
    openModal(target, 'split');
  });

  document.querySelectorAll('.filter-tab').forEach((btn) => {
    btn.addEventListener('click', () => selectEdition(btn.dataset.edition));
  });

  window.addEventListener('resize', positionFilterCapsule);

  // Modal controls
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
renderGallery();
requestAnimationFrame(positionFilterCapsule);
