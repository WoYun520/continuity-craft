import { foley } from '../audio/foley.js';

/* ==========================================================================
   Continuity● Live Playground — Ultra-Minimal "Less, but Better" Edition
   Controlled by ONE tactile Dieter Rams Physical Master Toggle Switch:
     OFF = Default AI (stepped, hard blink, zero spring)
     ON  = Continuity● (60fps spring, FLIP morph, Dynamic Island, zero-jump fold)
   ========================================================================== */

const ITEMS = [
  {
    id: 'glass',
    title: 'Liquid Glass',
    titleZh: '液态玻璃折射',
    accent: '#0284C7',
    desc: 'Convex SDF edge refraction with RGB dispersion and Fresnel rim light.',
    descZh: '圆角 SDF 凸面边缘折射，叠加微距 RGB 色散与菲涅尔玻璃高光。',
    island: 'Refracting · 60fps',
    islandZh: '液态光学折射 · 60fps',
  },
  {
    id: 'voice',
    title: 'Voice Fluid Orb',
    titleZh: 'AI 语音液态球',
    accent: '#4F46E5',
    desc: 'Three layered fluid cloud octaves breathing naturally with acoustic energy.',
    descZh: '三层流体云雾波纹，随实时语音能量柔和呼吸变形。',
    island: 'Listening · Harmonic',
    islandZh: '声纹流体呼吸中',
  },
  {
    id: 'diff',
    title: 'Inline Code Diff',
    titleZh: '流式代码 Diff',
    accent: '#059669',
    desc: 'Deleted lines collapse smoothly while proposed lines sweep in with zero jump.',
    descZh: '待删行平滑收合，新增代码翡翠绿扫入，周边代码零跳动。',
    island: 'Diff Ready · 0 Jump',
    islandZh: 'Diff 就绪 · 零跳动',
  },
];

export function mountLivePlayground(host, { getLang = () => 'en' } = {}) {
  const state = {
    continuity: true,
    tab: 'cards',        // 'cards' | 'agent'
    selected: 'glass',
    traceOpen: true,
    diffAccepted: false,
    tourRunning: false,
  };

  let tourTimers = [];
  let islandTimer = null;

  host.innerHTML = `
    <div class="pg-wrap" id="pg-root">
      <div class="pg-hdr">
        <div class="pg-hdr-left">
          <div class="pg-eyebrow">
            <span class="pg-live-dot"></span>
            <span data-pg-i18n="eyebrow">LIVE PLAYGROUND</span>
          </div>
          <h2 class="pg-title" data-pg-i18n="title">Flip one switch. Feel the difference.</h2>
          <p class="pg-sub" data-pg-i18n="sub">
            Toggle between naive Default AI hard cuts and 60fps Continuity● physics across the same calm workspace.
          </p>
        </div>

        <div class="pg-master-deck">
          <div class="rams-master" id="pg-rams-switch" role="switch" aria-checked="true" tabindex="0" title="Toggle Continuity● vs Default AI">
            <div class="rams-master-top">
              <span class="rams-led on" id="pg-rams-led"></span>
              <span class="rams-status" id="pg-rams-status">CONTINUITY · ON</span>
            </div>
            <div class="rams-track">
              <span class="rams-lbl-off">AI</span>
              <span class="rams-lbl-on">●</span>
              <div class="rams-thumb">
                <span class="rams-groove"></span>
              </div>
            </div>
          </div>

          <button class="oai-btn pg-tour-btn" id="pg-tour-btn" type="button">
            <span>▶</span>
            <span data-pg-i18n="tour">Auto-Compare</span>
          </button>
        </div>
      </div>

      <!-- Ultra-Clean Minimalist Workspace Frame -->
      <div class="pg-app continuity-on" id="pg-app">
        <div class="pg-app-bar">
          <!-- Centered Dynamic Island Live Pill -->
          <div class="pg-island" id="pg-island" aria-live="polite">
            <span class="pg-island-orb"></span>
            <span class="pg-island-txt" id="pg-island-txt">Continuity● · 60fps</span>
            <span class="pg-island-bars" aria-hidden="true"><i></i><i></i><i></i></span>
          </div>

          <!-- Clean 2-Tab Elastic Segmented Control -->
          <div class="pg-seg" id="pg-seg" role="tablist">
            <div class="pg-seg-pill" id="pg-seg-pill"></div>
            <button class="pg-seg-btn active" data-pg-tab="cards" type="button" role="tab" data-pg-i18n="tabCards">Cards</button>
            <button class="pg-seg-btn" data-pg-tab="agent" type="button" role="tab" data-pg-i18n="tabAgent">Agent</button>
          </div>
        </div>

        <div class="pg-body">
          <!-- TAB 1: 3 Minimal Cards -> Expansive Shared Preview -->
          <div class="pg-view active" data-pg-view="cards">
            <div class="pg-ws-grid">
              <div class="pg-proj-list">
                ${ITEMS.map((it) => `
                  <button class="pg-proj-card${it.id === state.selected ? ' active' : ''}" data-pg-proj="${it.id}" type="button" style="--pr-col:${it.accent}">
                    <span class="pg-proj-dot"></span>
                    <div class="pg-proj-text">
                      <div class="pg-proj-title">${it.title}</div>
                      <div class="pg-proj-zh">${it.titleZh}</div>
                    </div>
                  </button>
                `).join('')}
              </div>

              <div class="pg-inspector" id="pg-inspector">
                <div class="pg-insp-hero" id="pg-insp-hero">
                  <div class="pg-insp-lens" aria-hidden="true"></div>
                  <h3 class="pg-insp-title" id="pg-insp-title">Liquid Glass</h3>
                </div>
                <p class="pg-insp-desc" id="pg-insp-desc">${ITEMS[0].desc}</p>
                <div class="pg-insp-foot">
                  <span class="pg-insp-mode-pill" id="pg-insp-mode-pill">● 60fps Spring Active</span>
                </div>
              </div>
            </div>
          </div>

          <!-- TAB 2: Single Unified AI Response Card (Thinking Fold + Inline Diff) -->
          <div class="pg-view" data-pg-view="agent">
            <div class="pg-unified-agent">
              <button class="pg-trace-hdr" id="pg-trace-toggle" type="button">
                <span class="pg-trace-left">
                  <span class="pg-trace-dot"></span>
                  <span id="pg-trace-lbl">Thought for 2.4s · 3 steps</span>
                </span>
                <span class="pg-trace-chev" id="pg-trace-chev">▾</span>
              </button>

              <div class="pg-trace-body open" id="pg-trace-body">
                <div class="pg-trace-inner">
                  <div>1. Measure shared-element bounds via FLIP matrix</div>
                  <div>2. Replace linear 300ms with spring(180, 22)</div>
                  <div>3. Keep layout shifts strictly at 0.000</div>
                </div>
              </div>

              <div class="pg-diff-card">
                <div class="pg-diff-hdr">
                  <span>transition.ts</span>
                  <button class="pg-diff-btn" id="pg-diff-accept" type="button">Accept ⌘⏎</button>
                </div>
                <div class="pg-diff-code">
                  <div class="pg-diff-del" id="pg-diff-del">-  el.style.transition = 'all 0.3s linear';</div>
                  <div class="pg-diff-add" id="pg-diff-add1">+  el.animate([{ transform: from }, { transform: 'none' }],</div>
                  <div class="pg-diff-add" id="pg-diff-add2">+    { duration: 480, easing: 'cubic-bezier(.32,.72,0,1)' });</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const appEl = host.querySelector('#pg-app');
  const ramsBtn = host.querySelector('#pg-rams-switch');
  const ramsLed = host.querySelector('#pg-rams-led');
  const ramsStatus = host.querySelector('#pg-rams-status');
  const segWrap = host.querySelector('#pg-seg');
  const segPill = host.querySelector('#pg-seg-pill');
  const islandEl = host.querySelector('#pg-island');
  const islandTxt = host.querySelector('#pg-island-txt');
  const inspector = host.querySelector('#pg-inspector');
  const tourBtn = host.querySelector('#pg-tour-btn');

  function updateSegPill() {
    const activeBtn = segWrap.querySelector(`.pg-seg-btn[data-pg-tab="${state.tab}"]`);
    if (!activeBtn) return;
    segPill.style.width = `${activeBtn.offsetWidth}px`;
    segPill.style.transform = `translateX(${activeBtn.offsetLeft - 3}px)`;
  }

  function pulseIsland(msg, holdMs = 1500) {
    islandTxt.textContent = msg;
    islandEl.classList.add('expanded');
    clearTimeout(islandTimer);
    islandTimer = setTimeout(() => {
      islandEl.classList.remove('expanded');
      const isZh = getLang() === 'zh';
      islandTxt.textContent = state.continuity
        ? (isZh ? 'Continuity● · 60fps' : 'Continuity● · 60fps')
        : (isZh ? '普通 AI · 瞬移硬切' : 'Default AI · Stepped');
    }, holdMs);
  }

  function setContinuity(on, { silent = false } = {}) {
    state.continuity = Boolean(on);
    appEl.classList.toggle('continuity-on', state.continuity);
    appEl.classList.toggle('continuity-off', !state.continuity);
    ramsBtn.setAttribute('aria-checked', String(state.continuity));
    ramsBtn.classList.toggle('is-off', !state.continuity);
    ramsLed.classList.toggle('on', state.continuity);

    const isZh = getLang() === 'zh';
    ramsStatus.textContent = state.continuity
      ? (isZh ? 'CONTINUITY · 开' : 'CONTINUITY · ON')
      : (isZh ? '普通 AI · 关' : 'DEFAULT AI · OFF');

    const modePill = host.querySelector('#pg-insp-mode-pill');
    if (modePill) {
      modePill.textContent = state.continuity
        ? (isZh ? '● 60fps 物理连续已开启' : '● 60fps Spring Active')
        : (isZh ? '○ 普通 AI 瞬移硬切' : '○ Stepped Hard Cut');
    }

    if (!silent) {
      foley.playToggle(state.continuity);
      pulseIsland(state.continuity
        ? (isZh ? 'Continuity● 物理引擎已开' : 'Continuity● Physics On')
        : (isZh ? '已切回普通 AI 硬切' : 'Switched to Default AI'), 1400);
    }
  }

  function setTab(tabKey) {
    state.tab = tabKey;
    segWrap.querySelectorAll('.pg-seg-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.pgTab === tabKey);
    });
    host.querySelectorAll('.pg-view').forEach((v) => {
      v.classList.toggle('active', v.dataset.pgView === tabKey);
    });
    updateSegPill();
    foley.playTick(1380);
  }

  function selectItem(itemId, { quiet = false } = {}) {
    const it = ITEMS.find((x) => x.id === itemId);
    if (!it) return;
    state.selected = itemId;
    host.querySelectorAll('.pg-proj-card').forEach((c) => {
      c.classList.toggle('active', c.dataset.pgProj === itemId);
    });

    if (state.continuity && !quiet) {
      inspector.classList.remove('morph-pop');
      void inspector.offsetWidth;
      inspector.classList.add('morph-pop');
    }

    const isZh = getLang() === 'zh';
    host.querySelector('#pg-insp-hero').style.setProperty('--hero-col', it.accent);
    host.querySelector('#pg-insp-title').textContent = isZh ? `${it.title} · ${it.titleZh}` : it.title;
    host.querySelector('#pg-insp-desc').textContent = isZh ? it.descZh : it.desc;
    if (!quiet) {
      foley.playTick(1440);
      pulseIsland(isZh ? it.islandZh : it.island, 1200);
    }
  }

  function setTraceOpen(open) {
    state.traceOpen = Boolean(open);
    host.querySelector('#pg-trace-body').classList.toggle('open', state.traceOpen);
    host.querySelector('#pg-trace-chev').classList.toggle('closed', !state.traceOpen);
    foley.playTick(state.traceOpen ? 1420 : 1120);
  }

  function setDiffAccepted(accepted) {
    state.diffAccepted = Boolean(accepted);
    host.querySelector('#pg-diff-del').classList.toggle('collapsed', state.diffAccepted);
    host.querySelector('#pg-diff-add1').classList.toggle('settled', state.diffAccepted);
    host.querySelector('#pg-diff-add2').classList.toggle('settled', state.diffAccepted);
    const btn = host.querySelector('#pg-diff-accept');
    btn.textContent = state.diffAccepted ? 'Applied ✓' : 'Accept ⌘⏎';
    btn.classList.toggle('applied', state.diffAccepted);
    if (state.diffAccepted) foley.playChime();
    else foley.playTick(1160);
  }

  ramsBtn.addEventListener('click', () => setContinuity(!state.continuity));
  ramsBtn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setContinuity(!state.continuity);
    }
  });

  segWrap.querySelectorAll('.pg-seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => setTab(btn.dataset.pgTab));
  });
  host.querySelectorAll('.pg-proj-card').forEach((c) => {
    c.addEventListener('click', () => selectItem(c.dataset.pgProj));
  });
  host.querySelector('#pg-trace-toggle').addEventListener('click', () => setTraceOpen(!state.traceOpen));
  host.querySelector('#pg-diff-accept').addEventListener('click', () => setDiffAccepted(!state.diffAccepted));

  function stopTour() {
    tourTimers.forEach((id) => clearTimeout(id));
    tourTimers = [];
    state.tourRunning = false;
    tourBtn.classList.remove('running');
    syncLang();
  }

  tourBtn.addEventListener('click', () => {
    if (state.tourRunning) {
      stopTour();
      return;
    }
    state.tourRunning = true;
    tourBtn.classList.add('running');
    const isZh = getLang() === 'zh';
    tourBtn.innerHTML = `<span>■</span><span>${isZh ? '停止' : 'Stop'}</span>`;

    const seq = [
      [0,     () => { setContinuity(false); setTab('cards'); selectItem('glass', { quiet: true }); }],
      [850,   () => { selectItem('voice'); }],
      [1800,  () => { setTab('agent'); setTraceOpen(true); setDiffAccepted(false); }],
      [2700,  () => { setTraceOpen(false); setDiffAccepted(true); }],
      [3900,  () => { setContinuity(true); setTab('cards'); selectItem('glass', { quiet: true }); }],
      [5000,  () => { selectItem('voice'); }],
      [6100,  () => { selectItem('diff'); }],
      [7200,  () => { setTab('agent'); setTraceOpen(true); setDiffAccepted(false); }],
      [8300,  () => { setTraceOpen(false); setDiffAccepted(true); }],
      [9600,  () => { setTab('cards'); selectItem('glass', { quiet: true }); stopTour(); }],
    ];
    seq.forEach(([ms, fn]) => { tourTimers.push(setTimeout(fn, ms)); });
  });

  function syncLang() {
    const isZh = getLang() === 'zh';
    const dict = {
      eyebrow: isZh ? '整机试玩台 · LIVE PLAYGROUND' : 'LIVE PLAYGROUND',
      title: isZh ? '拨动一枚总开关，亲手感受手感差距。' : 'Flip one switch. Feel the difference.',
      sub: isZh
        ? '在普通 AI 硬切与 60fps Continuity● 物理连续之间一键切换，点点卡片和思维链即可体会。'
        : 'Toggle between naive Default AI hard cuts and 60fps Continuity● physics across the same calm workspace.',
      tour: isZh ? '自动对比' : 'Auto-Compare',
      tabCards: isZh ? '卡片' : 'Cards',
      tabAgent: isZh ? '智能体' : 'Agent',
    };
    host.querySelectorAll('[data-pg-i18n]').forEach((el) => {
      if (dict[el.dataset.pgI18n]) el.textContent = dict[el.dataset.pgI18n];
    });
    const traceLbl = host.querySelector('#pg-trace-lbl');
    if (traceLbl) traceLbl.textContent = isZh ? '已思考 2.4 秒 · 3 步推理（点击折叠）' : 'Thought for 2.4s · 3 steps (click to fold)';
    if (!state.tourRunning) {
      tourBtn.innerHTML = `<span>▶</span><span data-pg-i18n="tour">${dict.tour}</span>`;
    }
    setContinuity(state.continuity, { silent: true });
    selectItem(state.selected, { quiet: true });
    requestAnimationFrame(updateSegPill);
  }

  const ro = new ResizeObserver(updateSegPill);
  ro.observe(segWrap);
  requestAnimationFrame(updateSegPill);
  syncLang();

  return {
    syncLang,
    setContinuity,
    setTab,
    destroy() {
      stopTour();
      ro.disconnect();
    },
  };
}
