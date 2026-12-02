import './styles/main.css';
import { EDITIONS, CHAPTERS, PATTERNS, buildFullSkillPrompt, buildSkillMarkdown, CLI_SNIPPETS } from './data/catalog.js';
import { INTERACTIVE_HINTS } from './demos/math.js';
import { DemoScheduler } from './demos/registry.js';

const EDITION_LEAD = {
  '1.0': '1.1',
  '2.0': '2.1',
  '3.0': '3.2',
  '4.0': '4.1',
  '5.0': '5.1',
  '6.0': '6.1',
  '7.0': '7.1',
  '8.0': '8.2',
};

const state = {
  activeId: '5.1',
  lang: 'en',        // 'en' | 'zh'
  wbMode: 'after',   // 'after' | 'before' | 'curtain'
  slowMo: false,
  skillOpen: false,
  skillTab: 'download',
};

const scheduler = new DemoScheduler();
let wbCleanups = [];
let catalogCleanups = [];
let toastTimer = null;

function getEditionLabel(ed) {
  return EDITIONS.find((e) => e.id === ed)?.label || `Edition ${ed}`;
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

function buildVernierTicksHTML() {
  const N = 61;
  return Array.from({ length: N }, (_, i) => {
    const cls = i % 10 === 0 ? 'major' : (i % 5 === 0 ? 'mid' : 'short');
    return `<span class="vernier-tick ${cls}" data-tick="${i}"></span>`;
  }).join('');
}

function buildRadialDialSVG() {
  const cx = 220, cy = 220, rIn = 122, rOut = 148;
  let ticks = '';
  for (let i = 0; i < 72; i++) {
    const ang = ((i / 72) * 360 - 90) * (Math.PI / 180);
    const isMaj = i % 9 === 0;
    const len = isMaj ? 26 : (i % 3 === 0 ? 17 : 10);
    const x1 = cx + Math.cos(ang) * rIn;
    const y1 = cy + Math.sin(ang) * rIn;
    const x2 = cx + Math.cos(ang) * (rIn + len);
    const y2 = cy + Math.sin(ang) * (rIn + len);
    ticks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="rgba(17,17,17,${isMaj ? '0.32' : '0.14'})" stroke-width="${isMaj ? 1.1 : 0.8}"/>`;
  }

  let spokes = '';
  CHAPTERS.forEach((ch, idx) => {
    const deg = idx * 45 - 90;
    const rad = deg * (Math.PI / 180);
    const x1 = cx + Math.cos(rad) * (rIn - 2);
    const y1 = cy + Math.sin(rad) * (rIn - 2);
    const x2 = cx + Math.cos(rad) * (rOut + 12);
    const y2 = cy + Math.sin(rad) * (rOut + 12);
    const tx = cx + Math.cos(rad) * (rOut + 36);
    const ty = cy + Math.sin(rad) * (rOut + 36);
    const anchor = Math.abs(Math.cos(rad)) < 0.2 ? 'middle' : (Math.cos(rad) > 0 ? 'start' : 'end');
    spokes += `
      <g class="radial-spoke-group${ch.id === '5.0' ? ' active' : ''}" data-ed-spoke="${ch.id}">
        <line class="radial-spoke-line" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="rgba(17,17,17,0.45)" stroke-width="1.2"/>
        <text class="radial-spoke-label" x="${tx.toFixed(1)}" y="${(ty - 2).toFixed(1)}" text-anchor="${anchor}">${ch.title.split(' ')[0]}</text>
        <text class="radial-spoke-sub" x="${tx.toFixed(1)}" y="${(ty + 12).toFixed(1)}" text-anchor="${anchor}">${ch.id}</text>
      </g>
    `;
  });

  return `<svg class="radial-svg" viewBox="0 0 440 440" aria-label="8 Editions Radial Index">${ticks}${spokes}</svg>`;
}

function renderShell() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <!-- Fixed Left Optical Vernier Ruler -->
    <div class="vernier-rail" id="vernier-rail" aria-hidden="true" title="Drag or click to scrub manual">
      ${buildVernierTicksHTML()}
    </div>

    <!-- Scroll-Synced Full-Width Orange Caliper Scanline -->
    <div class="scanline-bar" id="scanline-bar">
      <div class="scanline-caret"></div>
      <button class="scanline-tag" id="scanline-install" type="button">
        <span>INSTALL SKILL</span>
      </button>
    </div>

    <div class="drafting-desk" id="top">
      <article class="manual-sheet">
        <!-- Top Index Grid (exact Devouring Details proportion) -->
        <header class="manual-top-grid">
          <div>
            <a class="orange-mark" href="#top" id="mark-home" aria-label="Continuity Reference Manual">
              <span class="orange-dot"></span>
              <span class="orange-word">CONTINUITY / 50</span>
            </a>
          </div>
          <nav class="toc-stack" aria-label="Manual Contents">
            <a class="toc-link" href="#dial">Index</a>
            <a class="toc-link" href="#workbench">Workbench</a>
            <a class="toc-link" href="#catalog">Chapters (1.0–8.0)</a>
            <button class="toc-link" id="toc-skill" type="button">Install Skill</button>
            <button class="toc-link muted" id="toc-lang" type="button">Language: EN / 中文</button>
          </nav>
        </header>

        <!-- 2-Column Manifesto -->
        <section class="manifesto-grid">
          <div>
            <p class="manifesto-p">
              Have you ever noticed how AI-generated interfaces snap abruptly, ghost double text, or fake glass with flat blur? Or how a single <em>shared element</em> makes an entire product feel calm and inevitable?
            </p>
            <p class="manifesto-zh">
              你有没有发现，AI 写出来的界面总是啪一下硬切、新旧文字重影，或者拿廉价模糊假装液态玻璃？其实只要补上真正的空间连续性与物理阻尼，整个产品的质感就会立刻脱胎换骨。
            </p>
          </div>
          <div>
            <p class="manifesto-p">
              Continuity is an interactive reference manual for interaction-curious builders, containing 8 editions, 50 live 60fps specimens, and copyable bilingual AI prompts.
            </p>
            <p class="manifesto-zh">
              Continuity 是一本为极致交互打造的实时参考手册，完整收录 1.0–8.0 八大篇章、50 个原生 60fps 活标本、源码配方与一键可装的中英文 Agent Skill。
            </p>
          </div>
        </section>

        <!-- Plate 01: Interactive Radial Study Dial -->
        <section class="plate-wrap" id="dial">
          <div class="radial-plate">
            ${buildRadialDialSVG()}
            <button class="radial-center-btn" id="radial-center-btn" type="button" title="Jump to Interactive Workbench">
              <span class="radial-center-num" id="radial-active-id">5.1</span>
              <span class="radial-center-lbl">OPEN ↗</span>
            </button>
          </div>
          <p class="plate-caption">Click any radial spoke to jump straight into that edition — all 50 specimens run live in native WebGL2, Canvas, SVG &amp; CSS</p>
        </section>

        <!-- Prose Interlude -->
        <section class="prose-section">
          <h2 class="prose-h2">Workbench</h2>
          <p class="prose-body">
            This is not a static gallery of recorded videos. Every specimen below runs natively at 60fps beside its exact engineering prompt and core recipe — switch between <em>Continuity</em>, <em>Default AI</em>, and a live <em>Wipe Curtain</em> to feel why each detail matters.
          </p>
          <p class="prose-muted">
            Use ↑ / ↓ keys to step through all 50 studies, drag directly on playable specimens, or copy the bilingual prompt straight into Cursor, Claude Code, Codex, or Antigravity.
          </p>
        </section>

        <!-- Plate 02: 3-Column Interactive Platform Workbench -->
        <section class="workbench-section" id="workbench">
          <div class="workbench-frame">
            <!-- Col 1: Precision Line Minimap (all 50 studies) -->
            <aside class="wb-minimap" id="wb-minimap" aria-label="50 Studies Line Minimap"></aside>

            <!-- Col 2: Editorial Notes + Prompt + Highlighted Core Recipe -->
            <div class="wb-notes">
              <div class="wb-notes-top">
                <div class="wb-kicker">
                  <span class="wb-kicker-dot"></span>
                  <span id="wb-kicker-text">5.1 · REAL-TIME OPTICS</span>
                </div>
                <h3 class="wb-title" id="wb-title">WebGL2 Liquid Glass Lens</h3>
                <div class="wb-title-zh" id="wb-title-zh">WebGL2 液态玻璃透镜</div>
                <p class="wb-prompt-card" id="wb-prompt"></p>
                <pre class="wb-code-block" id="wb-code"></pre>
                <div class="wb-specs-inline" id="wb-specs"></div>
              </div>
              <div class="wb-note-actions">
                <div style="display:flex;gap:6px">
                  <button class="manual-btn" id="wb-lang-btn" type="button">EN / 中文</button>
                  <button class="manual-btn" id="wb-copy-code" type="button">Copy Recipe</button>
                </div>
                <button class="manual-btn orange" id="wb-copy-prompt" type="button">Copy Prompt</button>
              </div>
            </div>

            <!-- Col 3: Live 60fps Specimen Stage -->
            <div class="wb-stage-col" id="wb-stage-col">
              <div class="wb-stage-toolbar" role="group" aria-label="Specimen mode">
                <button class="wb-tool-btn active" data-wb-mode="after" type="button">Continuity</button>
                <button class="wb-tool-btn" data-wb-mode="before" type="button">Default AI</button>
                <button class="wb-tool-btn" data-wb-mode="curtain" type="button">Wipe</button>
                <button class="wb-tool-btn" id="wb-slowmo-btn" type="button">0.3×</button>
              </div>
              <div class="wb-live-stage" id="wb-live-stage"></div>
              <div class="wb-stage-pill">
                <button class="wb-nav-arrow" id="wb-prev" type="button" aria-label="Previous study">‹</button>
                <span class="wb-kicker-dot"></span>
                <span id="wb-pill-label" style="font-weight:500">5.1 WebGL2 Liquid Glass Lens</span>
                <button class="wb-nav-arrow" id="wb-next" type="button" aria-label="Next study">›</button>
              </div>
            </div>
          </div>
          <p class="plate-caption" style="margin-top:14px">Two-column manual notes paired with a live interactive specimen stage — click any line in the left minimap</p>
        </section>

        <!-- Complete 8-Edition Specimen Archive inside the Manual Sheet -->
        <section class="catalog-section" id="catalog">
          <div class="prose-section" style="margin-top:0;margin-bottom:44px;max-width:none">
            <h2 class="prose-h2">All 50 Specimens · Editions 1.0–8.0</h2>
            <p class="prose-muted">
              Scroll through every live chapter below. Click any specimen to load it into the Workbench above with its full bilingual AI prompt, core recipe, and Before/After Wipe Curtain.
            </p>
          </div>
          <div id="catalog-chapters"></div>
        </section>

        <footer class="manual-colophon">
          <span>● CONTINUITY REFERENCE MANUAL · EDITIONS 1.0–8.0 (50 LIVE STUDIES)</span>
          <span>NATIVE WEBGL2 / CANVAS / SVG / CSS · ZERO VIDEO LOOPS</span>
        </footer>
      </article>
    </div>

    <!-- Install Skill Modal -->
    <div class="modal-backdrop" id="skill-backdrop" aria-hidden="true" role="dialog" aria-modal="true">
      <div class="skill-shell">
        <div class="modal-hdr">
          <div>
            <div style="font-family:var(--font-mono);font-size:10.5px;color:var(--ink-muted);margin-bottom:3px">AGENT SKILL · 50 PATTERNS (1.0–8.0)</div>
            <h2 style="font-size:20px;font-weight:500;letter-spacing:-0.02em">Install Continuity Skill</h2>
          </div>
          <button class="modal-close" id="skill-close" type="button" aria-label="Close">✕</button>
        </div>
        <div class="modal-tabs">
          <div class="tab-row">
            <button class="tab-btn skill-tab active" data-skill-tab="download" type="button">SKILL.md</button>
            <button class="tab-btn skill-tab" data-skill-tab="cli" type="button">CLI Setup</button>
            <button class="tab-btn skill-tab" data-skill-tab="raw" type="button">Raw Prompt</button>
          </div>
          <div class="tab-row">
            <button class="tab-btn lang-tab active" data-lang="en" type="button">EN</button>
            <button class="tab-btn lang-tab" data-lang="zh" type="button">中文</button>
          </div>
        </div>
        <div class="modal-body" id="skill-body"></div>
        <div class="modal-foot">
          <span style="font-family:var(--font-mono);font-size:11px;color:var(--ink-muted)">Antigravity · Claude Code · Cursor · Codex</span>
          <div style="display:flex;gap:8px">
            <button class="manual-btn" id="skill-copy-all" type="button">Copy All 50</button>
            <button class="manual-btn orange" id="skill-download-btn" type="button">Download SKILL.md</button>
          </div>
        </div>
      </div>
    </div>

    <div class="site-toast" id="site-toast" role="status" aria-live="polite"></div>
  `;
}

/* ================= Left Vernier Ruler + Scroll-Synced Orange Laser Scanline ================= */
function initVernierScanline() {
  const rail = document.getElementById('vernier-rail');
  const bar = document.getElementById('scanline-bar');
  const ticks = [...rail.querySelectorAll('.vernier-tick')];

  const update = () => {
    const rect = rail.getBoundingClientRect();
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    const y = rect.top + p * rect.height;
    bar.style.top = `${y.toFixed(1)}px`;

    const activeIdx = Math.round(p * (ticks.length - 1));
    ticks.forEach((tk, i) => {
      tk.classList.toggle('near', Math.abs(i - activeIdx) <= 1);
    });
  };

  let ticking = false;
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => { update(); ticking = false; });
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', update);

  // Interactive caliper scrubbing by clicking/dragging on the left vernier ruler!
  let dragging = false;
  const scrubTo = (clientY) => {
    const rect = rail.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: p * maxScroll, behavior: 'instant' });
  };
  rail.addEventListener('pointerdown', (e) => { dragging = true; rail.setPointerCapture(e.pointerId); scrubTo(e.clientY); });
  rail.addEventListener('pointermove', (e) => { if (dragging) scrubTo(e.clientY); });
  rail.addEventListener('pointerup', () => { dragging = false; });

  update();
}

/* ================= 3-Column Interactive Workbench ================= */
function renderMinimap() {
  const mm = document.getElementById('wb-minimap');
  mm.innerHTML = `
    <div class="wb-minimap-hdr">
      <span>SPECIMENS</span>
      <span>50</span>
    </div>
    ${CHAPTERS.map((ch) => {
      const items = PATTERNS.filter((p) => p.edition === ch.id);
      return `
        <div class="mm-group">
          <div class="mm-group-title">${ch.id} ${ch.title.split(' ')[0]}</div>
          ${items.map((p) => `
            <button class="mm-item${p.id === state.activeId ? ' active' : ''}" data-mm-id="${p.id}" type="button">
              <span class="mm-tick"></span>
              <span class="mm-item-title">${p.id} ${p.title}</span>
            </button>
          `).join('')}
        </div>
      `;
    }).join('')}
  `;

  mm.querySelectorAll('.mm-item').forEach((btn) => {
    btn.addEventListener('click', () => selectWorkbenchStudy(btn.dataset.mmId));
  });
}

function mountWorkbenchStage(pattern) {
  wbCleanups.forEach((fn) => fn());
  wbCleanups = [];

  const col = document.getElementById('wb-stage-col');
  const stage = document.getElementById('wb-live-stage');
  col.classList.toggle('theme-dark', pattern.theme === 'dark');
  stage.innerHTML = '';

  document.querySelectorAll('[data-wb-mode]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.wbMode === state.wbMode);
  });

  if (state.wbMode === 'curtain') {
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

    wbCleanups.push(scheduler.mount(pattern.id, wrap.querySelector('.after'), { alwaysActive: true, mode: 'after', lockedMode: true }));
    wbCleanups.push(scheduler.mount(pattern.id, wrap.querySelector('.before'), { alwaysActive: true, mode: 'before', lockedMode: true }));
  } else {
    wbCleanups.push(scheduler.mount(pattern.id, stage, { alwaysActive: true, mode: state.wbMode, lockedMode: true }));
  }
}

function selectWorkbenchStudy(id, { scrollToWb = false } = {}) {
  const pattern = PATTERNS.find((p) => p.id === id);
  if (!pattern) return;
  state.activeId = id;

  // Update Radial Dial active state
  document.getElementById('radial-active-id').textContent = pattern.id;
  document.querySelectorAll('[data-ed-spoke]').forEach((g) => {
    g.classList.toggle('active', g.dataset.edSpoke === pattern.edition);
  });

  // Update Minimap active state (keep centered inside minimap container without scrolling window)
  const mmEl = document.getElementById('wb-minimap');
  document.querySelectorAll('.mm-item').forEach((btn) => {
    const isAct = btn.dataset.mmId === id;
    btn.classList.toggle('active', isAct);
    if (isAct && mmEl) {
      mmEl.scrollTop = Math.max(0, btn.offsetTop - mmEl.clientHeight * 0.42);
    }
  });

  // Update Catalog card highlight
  document.querySelectorAll('.spec-card').forEach((card) => {
    card.classList.toggle('selected', card.dataset.studyId === id);
  });

  // Update Editorial Notes
  const ch = CHAPTERS.find((c) => c.id === pattern.edition);
  document.getElementById('wb-kicker-text').textContent = `${pattern.id} · ${ch ? ch.title.toUpperCase() : pattern.edition}`;
  document.getElementById('wb-title').textContent = pattern.title;
  document.getElementById('wb-title-zh').textContent = pattern.titleZh;
  document.getElementById('wb-prompt').textContent = state.lang === 'zh' ? pattern.promptZh : pattern.promptEn;
  document.getElementById('wb-code').textContent = pattern.code;
  document.getElementById('wb-specs').innerHTML = `
    <span>${pattern.curve}</span>
    <span>${pattern.duration}</span>
    ${INTERACTIVE_HINTS[pattern.id] ? `<span style="color:var(--orange)">● ${INTERACTIVE_HINTS[pattern.id]}</span>` : ''}
  `;
  document.getElementById('wb-copy-prompt').textContent = state.lang === 'zh' ? 'Copy Prompt (中文)' : 'Copy Prompt (EN)';
  document.getElementById('wb-pill-label').textContent = `${pattern.id} ${pattern.title}`;

  mountWorkbenchStage(pattern);

  if (scrollToWb) {
    document.getElementById('workbench').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

/* ================= Complete 50-Specimen Archival Index ================= */
function renderCatalog() {
  catalogCleanups.forEach((fn) => fn());
  catalogCleanups = [];

  const host = document.getElementById('catalog-chapters');
  host.innerHTML = '';
  const frag = document.createDocumentFragment();

  CHAPTERS.forEach((ch) => {
    const items = PATTERNS.filter((p) => p.edition === ch.id);
    const sec = document.createElement('div');
    sec.className = 'catalog-chapter';
    sec.id = `chapter-${ch.id}`;

    sec.innerHTML = `
      <div class="catalog-ch-head">
        <div><span class="catalog-ch-num">${ch.num} / EDITION ${ch.id}</span></div>
        <div>
          <h3 class="catalog-ch-title">${ch.title}<span class="catalog-ch-zh">${ch.titleZh}</span></h3>
          <p class="catalog-ch-thesis" data-chapter="${ch.id}">${state.lang === 'zh' ? ch.thesisZh : ch.thesis}</p>
        </div>
      </div>
    `;

    const grid = document.createElement('div');
    grid.className = 'specimen-grid';

    items.forEach((p) => {
      const card = document.createElement('article');
      card.className = `spec-card${p.id === state.activeId ? ' selected' : ''}`;
      card.dataset.studyId = p.id;
      card.tabIndex = 0;

      const stage = document.createElement('div');
      stage.className = `spec-stage ${p.theme === 'dark' ? 'theme-dark' : 'theme-white'}`;

      const hint = INTERACTIVE_HINTS[p.id];
      const foot = document.createElement('div');
      foot.className = 'spec-foot';
      foot.innerHTML = `
        <div class="spec-foot-left">
          <span class="spec-id">${p.id}</span>
          <span class="spec-name">${p.title}</span>
          <span class="spec-name-zh">${p.titleZh}</span>
        </div>
        <span class="spec-tag">${hint ? `<span class="spec-play-dot"></span>${hint}` : 'LOAD ↗'}</span>
      `;

      card.appendChild(stage);
      card.appendChild(foot);
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-interactive="true"]')) return;
        selectWorkbenchStudy(p.id, { scrollToWb: true });
      });

      grid.appendChild(card);
      catalogCleanups.push(scheduler.mount(p.id, stage, { alwaysActive: false, mode: 'after', lockedMode: false }));
    });

    sec.appendChild(grid);
    frag.appendChild(sec);
  });

  host.appendChild(frag);
}

/* ================= Language & Skill Modal ================= */
function syncLangUI() {
  document.body.classList.toggle('lang-zh', state.lang === 'zh');
  const tocBtn = document.getElementById('toc-lang');
  if (tocBtn) {
    tocBtn.textContent = state.lang === 'zh' ? 'Language: 中文 (Switch EN)' : 'Language: EN (切换中文)';
    tocBtn.classList.toggle('active-lang', state.lang === 'zh');
  }
  const wbBtn = document.getElementById('wb-lang-btn');
  if (wbBtn) wbBtn.textContent = state.lang === 'zh' ? '中文' : 'EN';

  document.querySelectorAll('.lang-tab[data-lang]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === state.lang);
  });
  document.querySelectorAll('.catalog-ch-thesis[data-chapter]').forEach((el) => {
    const ch = CHAPTERS.find((c) => c.id === el.dataset.chapter);
    if (ch) el.textContent = state.lang === 'zh' ? ch.thesisZh : ch.thesis;
  });

  const p = PATTERNS.find((x) => x.id === state.activeId);
  if (p) {
    document.getElementById('wb-prompt').textContent = state.lang === 'zh' ? p.promptZh : p.promptEn;
    document.getElementById('wb-copy-prompt').textContent = state.lang === 'zh' ? 'Copy Prompt (中文)' : 'Copy Prompt (EN)';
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
      <div style="padding:14px;border-radius:10px;border:1px solid var(--hairline);background:var(--sheet-subtle);display:flex;justify-content:space-between;align-items:center;gap:12px">
        <div>
          <div style="font-family:var(--font-mono);font-size:12px;font-weight:500">ui-continuity-craft/${state.lang === 'zh' ? 'SKILL.zh-CN.md' : 'SKILL.md'}</div>
          <div style="font-size:12px;color:var(--ink-muted);margin-top:2px">50 production patterns · ${kb} KB</div>
        </div>
        <button class="manual-btn" id="skill-copy-md" type="button">Copy File</button>
      </div>
      <pre class="wb-code-block" style="max-height:240px;overflow-y:auto"></pre>
    `;
    body.querySelector('pre').textContent = md.slice(0, 1350) + '\n\n... (all 50 studies included)';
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
    body.innerHTML = `<div style="padding:14px;border-radius:10px;border:1px solid var(--hairline);background:var(--sheet-subtle);font-size:13px;line-height:1.6;max-height:300px;overflow-y:auto;white-space:pre-wrap"></div>`;
    body.querySelector('div').textContent = buildFullSkillPrompt(state.lang);
  }
}

function bindEvents() {
  const toggleLang = () => {
    state.lang = state.lang === 'en' ? 'zh' : 'en';
    syncLangUI();
  };
  document.getElementById('toc-lang').addEventListener('click', toggleLang);
  document.getElementById('wb-lang-btn').addEventListener('click', toggleLang);

  document.getElementById('scanline-install').addEventListener('click', openSkillModal);
  document.getElementById('toc-skill').addEventListener('click', openSkillModal);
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

  // Radial Dial interactions
  document.querySelectorAll('[data-ed-spoke]').forEach((g) => {
    g.addEventListener('click', () => {
      const lead = EDITION_LEAD[g.dataset.edSpoke] || '1.1';
      selectWorkbenchStudy(lead, { scrollToWb: true });
    });
  });
  document.getElementById('radial-center-btn').addEventListener('click', () => {
    document.getElementById('workbench').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Workbench controls
  document.querySelectorAll('[data-wb-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.wbMode = btn.dataset.wbMode;
      const p = PATTERNS.find((x) => x.id === state.activeId);
      if (p) mountWorkbenchStage(p);
    });
  });
  document.getElementById('wb-slowmo-btn').addEventListener('click', () => {
    state.slowMo = !state.slowMo;
    document.getElementById('wb-slowmo-btn').classList.toggle('active', state.slowMo);
    scheduler.setSlowMo(state.slowMo);
  });

  const stepStudy = (delta) => {
    const idx = PATTERNS.findIndex((p) => p.id === state.activeId);
    const next = PATTERNS[(idx + delta + PATTERNS.length) % PATTERNS.length];
    selectWorkbenchStudy(next.id);
  };
  document.getElementById('wb-prev').addEventListener('click', () => stepStudy(-1));
  document.getElementById('wb-next').addEventListener('click', () => stepStudy(1));

  document.getElementById('wb-copy-prompt').addEventListener('click', () => {
    const p = PATTERNS.find((x) => x.id === state.activeId);
    if (p) copyText(state.lang === 'zh' ? p.promptZh : p.promptEn, `${p.id} Prompt`);
  });
  document.getElementById('wb-copy-code').addEventListener('click', () => {
    const p = PATTERNS.find((x) => x.id === state.activeId);
    if (p) copyText(p.code, `${p.id} Core Recipe`);
  });

  window.addEventListener('keydown', (e) => {
    if (state.skillOpen && e.key === 'Escape') { closeSkillModal(); return; }
    if (state.skillOpen) return;
    if (e.key === 'ArrowDown' && e.metaKey) { e.preventDefault(); stepStudy(1); }
    else if (e.key === 'ArrowUp' && e.metaKey) { e.preventDefault(); stepStudy(-1); }
  });
}

renderShell();
renderMinimap();
renderCatalog();
bindEvents();
syncLangUI();
selectWorkbenchStudy(state.activeId, { scrollToWb: false });
initVernierScanline();
