import './styles/main.css';
import { EDITIONS, CHAPTERS, PATTERNS, buildFullSkillPrompt, buildSkillMarkdown, CLI_SNIPPETS } from './data/catalog.js';
import { INTERACTIVE_HINTS } from './demos/math.js';
import { DemoScheduler } from './demos/registry.js';

const state = {
  activeId: '5.1',
  lang: 'en',        // 'en' | 'zh'
  studioMode: 'after', // 'after' | 'before' | 'wipe'
  wipePct: 46,
  slowMo: false,
  skillOpen: false,
  skillTab: 'download',
};

const scheduler = new DemoScheduler();
let studioCleanups = [];
let galleryCleanups = [];
let toastTimer = null;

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
      <!-- Fixed Serene Left Navigation Rail (OpenAI architecture) -->
      <aside class="left-rail" aria-label="Archive navigation">
        <div>
          <a class="rail-brand" href="#top" id="brand-home">
            <span class="rail-orb"></span>
            <span>Continuity</span>
          </a>

          <nav class="rail-nav-group">
            <div class="rail-section-lbl">Explore</div>
            <a class="rail-link active" href="#studio" data-rail="studio">
              <span>Live Studio</span>
              <span class="rail-num">60fps</span>
            </a>
            <a class="rail-link" href="#chapters" data-rail="all">
              <span>All Specimens</span>
              <span class="rail-num">50</span>
            </a>
          </nav>

          <nav class="rail-nav-group">
            <div class="rail-section-lbl">Editions</div>
            ${CHAPTERS.map((ch) => {
              const shortNames = {
                '1.0': 'Spatial',
                '2.0': 'State',
                '3.0': 'Tactile',
                '4.0': 'Precision',
                '5.0': 'Optics',
                '6.0': 'Acoustic',
                '7.0': 'Desktop',
                '8.0': 'Hardware',
              };
              return `
              <a class="rail-link" href="#chapter-${ch.id}" data-rail-ch="${ch.id}">
                <span>${shortNames[ch.id] || ch.title.split(' ')[0]}</span>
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

      <!-- Main Open Porcelain Canvas -->
      <main class="oai-canvas">
        <div class="oai-inner">
          <!-- Calm OpenAI Editorial Opening -->
          <section class="calm-opening">
            <h1 class="opening-headline">
              <span>Motion that feels</span>
              <span class="emotive-point-inline" id="emotive-orb" title="Click for a surprise study"></span>
              <span>inevitable.</span>
            </h1>
            <p class="opening-sub">
              Fifty live interface continuity specimens built in native WebGL2, Canvas, SVG, and CSS.
              Inspect every transition in slow motion, wipe between Default AI and Continuity, and copy production prompts.
            </p>
            <p class="opening-sub-zh">
              50 项原生纯代码 60fps 交互连续性标本——无需视频录屏，支持实时滑动对比「普通 AI 硬切」与「Continuity●」，并一键复制中英文 AI Prompt。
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
          </section>

          <!-- Expansive Interactive Specimen Studio -->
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
                  <button class="mode-pill" data-studio-mode="wipe" type="button">Wipe</button>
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
                  <span class="spec-pane-lbl" id="spec-title-lbl">AI Prompt · 5.1 WebGL2 Liquid Glass Lens</span>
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
                  <span class="spec-pane-lbl">Core Recipe</span>
                  <button class="oai-btn" id="spec-copy-code" type="button" style="height:28px;padding:0 11px;font-size:11.5px">Copy Code</button>
                </div>
                <pre class="spec-code-pre" id="spec-code"></pre>
                <div class="spec-pane-foot">
                  <span style="font-size:12px;color:var(--ink-muted)">GPU-composited · Interruptible · Reduced-motion safe</span>
                </div>
              </div>
            </div>
          </section>

          <!-- All 8 Serene Editorial Chapters -->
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
      pop.innerHTML = hits.map((p) => `
        <button class="sr-item" data-sr-id="${p.id}" type="button">
          <span><strong>${p.id}</strong> ${p.title} ${p.titleZh ? `<span style="color:var(--ink-muted);margin-left:6px">${p.titleZh}</span>` : ''}</span>
          <span class="sr-meta">Edition ${p.edition}</span>
        </button>
      `).join('');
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

/* ================= Expansive Studio + Bug-Free Opaque Wipe Curtain ================= */
function mountStudioStage(pattern) {
  studioCleanups.forEach((fn) => fn());
  studioCleanups = [];

  const card = document.getElementById('studio-card');
  const area = document.getElementById('studio-live-area');
  const isDark = pattern.theme === 'dark';
  card.classList.toggle('theme-dark', isDark);
  area.innerHTML = '';

  document.querySelectorAll('[data-studio-mode]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.studioMode === state.studioMode);
  });

  if (state.studioMode === 'wipe') {
    const wrap = document.createElement('div');
    wrap.className = `curtain-wrap ${isDark ? 'theme-dark' : 'theme-white'}`;
    wrap.style.setProperty('--wipe', `${state.wipePct}%`);
    wrap.innerHTML = `
      <div class="curtain-layer after"></div>
      <div class="curtain-layer before"></div>
      <span class="curtain-chip left">BEFORE · Default AI</span>
      <span class="curtain-chip right">AFTER · Continuity●</span>
      <div class="curtain-line"><div class="curtain-handle">‹›</div></div>
    `;
    area.appendChild(wrap);

    let dragging = false;
    const setWipe = (clientX) => {
      const r = wrap.getBoundingClientRect();
      if (r.width <= 0) return;
      state.wipePct = Math.max(8, Math.min(92, ((clientX - r.left) / r.width) * 100));
      wrap.style.setProperty('--wipe', `${state.wipePct.toFixed(2)}%`);
    };
    wrap.addEventListener('pointerdown', (e) => {
      dragging = true;
      wrap.setPointerCapture(e.pointerId);
      setWipe(e.clientX);
    });
    wrap.addEventListener('pointermove', (e) => {
      if (dragging) setWipe(e.clientX);
    });
    wrap.addEventListener('pointerup', () => { dragging = false; });
    wrap.addEventListener('pointercancel', () => { dragging = false; });

    studioCleanups.push(scheduler.mount(pattern.id, wrap.querySelector('.after'), { alwaysActive: true, mode: 'after', lockedMode: true }));
    studioCleanups.push(scheduler.mount(pattern.id, wrap.querySelector('.before'), { alwaysActive: true, mode: 'before', lockedMode: true }));
  } else {
    studioCleanups.push(scheduler.mount(pattern.id, area, { alwaysActive: true, mode: state.studioMode, lockedMode: true }));
  }
}

function selectStudioStudy(id, { scrollToStudio = false } = {}) {
  const pattern = PATTERNS.find((p) => p.id === id);
  if (!pattern) return;
  state.activeId = id;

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
    ${INTERACTIVE_HINTS[pattern.id] ? `<span style="color:var(--point)">● ${INTERACTIVE_HINTS[pattern.id]}</span>` : ''}
  `;

  document.querySelectorAll('.oai-card').forEach((card) => {
    card.classList.toggle('active', card.dataset.studyId === id);
  });

  mountStudioStage(pattern);

  if (scrollToStudio) {
    document.getElementById('studio').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

/* ================= 8 OpenAI Editorial Chapters ================= */
function renderChapters() {
  galleryCleanups.forEach((fn) => fn());
  galleryCleanups = [];

  const host = document.getElementById('chapters');
  host.innerHTML = '';
  const frag = document.createDocumentFragment();

  CHAPTERS.forEach((ch) => {
    const items = PATTERNS.filter((p) => p.edition === ch.id);
    const sec = document.createElement('section');
    sec.className = 'oai-chapter';
    sec.id = `chapter-${ch.id}`;

    sec.innerHTML = `
      <div class="oai-chapter-hdr">
        <div class="oai-chapter-title-row">
          <span class="oai-chapter-num">${ch.num}</span>
          <h2 class="oai-chapter-title">${ch.title}</h2>
          <span class="oai-chapter-zh">${ch.titleZh}</span>
        </div>
        <p class="oai-chapter-thesis" data-chapter="${ch.id}">${state.lang === 'zh' ? ch.thesisZh : ch.thesis}</p>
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
        <div class="oai-card-title-row">
          <span class="oai-card-id">${p.id}</span>
          <h3 class="oai-card-title">${p.title}</h3>
          <span class="oai-card-zh">${p.titleZh}</span>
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
    if (state.skillOpen && e.key === 'Escape') { closeSkillModal(); return; }
  });
}

renderShell();
initEmotiveOrb();
initSearch();
renderChapters();
bindEvents();
syncLangUI();
selectStudioStudy(state.activeId, { scrollToStudio: false });
