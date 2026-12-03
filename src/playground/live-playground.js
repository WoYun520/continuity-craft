import { foley } from '../audio/foley.js';

/* ==========================================================================
   Continuity● Live Playground — "Aura AI Workspace"
   Fuses 7 flagship continuity physics into ONE real playable micro-app
   controlled by a tactile Dieter Rams Physical Master Toggle Switch:
     OFF = Default AI (stepped, hard blink, zero spring, flat blur)
     ON  = Continuity● (60fps spring, FLIP split, Dynamic Island, Gaussian Dock)
   ========================================================================== */

const PROJECTS = [
  {
    id: 'glass',
    tag: 'OPTICS 5.1',
    title: 'Liquid Glass Toolbar',
    titleZh: '液态玻璃导航栏',
    metric: '60fps · SDF',
    accent: '#0284C7',
    desc: 'Convex edge refraction with subtle RGB chromatic dispersion and top-left Fresnel specular rim.',
    descZh: '基于圆角 SDF 法线的凸面折射，叠加微距 RGB 色散与左上角菲涅尔玻璃高光。',
    code: 'refractPx = -sdGrad(p) * pow(edge, 2.4) * 26.0;',
  },
  {
    id: 'voice',
    tag: 'AGENT 9.1',
    title: 'Voice Fluid Orb',
    titleZh: 'AI 语音液态球',
    metric: 'GLSL ES 3.00',
    accent: '#4F46E5',
    desc: 'Three phase-shifted fluid cloud octaves breathing with live acoustic energy inside a soft SDF mask.',
    descZh: '三层相位错开的流体云雾波纹，随实时语音能量呼吸起伏并平滑牵引内核。',
    code: 'r = 0.34 + 0.025 * u_voiceEnergy + wobble(ang);',
  },
  {
    id: 'diff',
    tag: 'IDE 9.4',
    title: 'Inline Diff Stream',
    titleZh: '流式代码 Diff',
    metric: 'Zero Jump',
    accent: '#059669',
    desc: 'Deleted lines collapse smoothly while proposed code sweeps in emerald without shifting surrounding lines.',
    descZh: '待删代码柔暗收合，新增代码翡翠绿扫入，点击采纳时周边代码零跳动。',
    code: 'del.style.maxHeight = lerp(24, 0, acceptP) + "px";',
  },
];

const DOCK_ITEMS = [
  { key: 'workspace', icon: '✦', label: 'Studio', color: '#2563EB' },
  { key: 'agent', icon: '◈', label: 'Agent', color: '#4F46E5' },
  { key: 'audio', icon: '◉', label: 'Audio', color: '#DB2777' },
  { key: 'audit', icon: '⚡', label: 'Audit', color: '#EA580C' },
  { key: 'diff', icon: '⌘', label: 'Diff', color: '#059669' },
];

export function mountLivePlayground(host, { getLang = () => 'en' } = {}) {
  const state = {
    continuity: true,     // Master Dieter Rams Toggle: true = Continuity●, false = Default AI
    tab: 'workspace',     // 'workspace' | 'agent' | 'audio'
    selectedProj: 'glass',
    islandExpanded: false,
    traceOpen: true,
    diffAccepted: false,
    sliderVal: 68,
    tourRunning: false,
  };

  let tourTimers = [];
  let islandTimer = null;

  host.innerHTML = `
    <div class="pg-wrap" id="pg-root">
      <!-- Masthead + Physical Dieter Rams Master Switch -->
      <div class="pg-hdr">
        <div class="pg-hdr-left">
          <div class="pg-eyebrow">
            <span class="pg-live-dot"></span>
            <span data-pg-i18n="eyebrow">LIVE PLAYGROUND · FULL-APP DEMO</span>
          </div>
          <h2 class="pg-title" data-pg-i18n="title">Feel the difference in one real app.</h2>
          <p class="pg-sub" data-pg-i18n="sub">
            Flip the physical Dieter Rams master switch to compare naive Default AI hard cuts against 7 live Continuity● physics working together.
          </p>
        </div>

        <div class="pg-master-deck">
          <!-- Tactile Dieter Rams Physical Master Toggle Switch -->
          <div class="rams-master" id="pg-rams-switch" role="switch" aria-checked="true" tabindex="0" title="Toggle Continuity● vs Default AI">
            <div class="rams-master-top">
              <span class="rams-led on" id="pg-rams-led"></span>
              <span class="rams-status" id="pg-rams-status">CONTINUITY · ON</span>
            </div>
            <div class="rams-track">
              <span class="rams-lbl-off">AI</span>
              <span class="rams-lbl-on">●</span>
              <div class="rams-thumb" id="pg-rams-thumb">
                <span class="rams-groove"></span>
              </div>
            </div>
          </div>

          <button class="oai-btn primary pg-tour-btn" id="pg-tour-btn" type="button">
            <span>▶</span>
            <span data-pg-i18n="tour">Auto-Compare Tour</span>
          </button>
        </div>
      </div>

      <!-- Full-App Interactive Micro-Product Frame ("Aura AI Workspace") -->
      <div class="pg-app continuity-on" id="pg-app">
        <!-- macOS Window Chrome + Dynamic Island Capsule -->
        <div class="pg-app-bar">
          <div class="pg-win-dots" aria-hidden="true">
            <i style="background:#FF5F57"></i>
            <i style="background:#FEBC2E"></i>
            <i style="background:#28C840"></i>
          </div>

          <!-- 2.1 Dynamic Island Interactive Live Pill -->
          <button class="pg-island" id="pg-island" type="button" title="Click to pulse Dynamic Island">
            <span class="pg-island-orb"></span>
            <span class="pg-island-txt" id="pg-island-txt">Aura Ready · 60fps</span>
            <span class="pg-island-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
          </button>

          <!-- 1.7 Elastic Shared-Element Segmented Nav -->
          <div class="pg-seg" id="pg-seg" role="tablist">
            <div class="pg-seg-pill" id="pg-seg-pill"></div>
            <button class="pg-seg-btn active" data-pg-tab="workspace" type="button" role="tab">Workspace</button>
            <button class="pg-seg-btn" data-pg-tab="agent" type="button" role="tab">Agent</button>
            <button class="pg-seg-btn" data-pg-tab="audio" type="button" role="tab">Physics</button>
          </div>
        </div>

        <!-- App Body (3 Switchable Playable Views) -->
        <div class="pg-body">
          <!-- TAB 1: WORKSPACE (1.1 / 9.3 FLIP Card List -> Shared Split Inspector) -->
          <div class="pg-view active" data-pg-view="workspace">
            <div class="pg-ws-grid">
              <div class="pg-proj-list" id="pg-proj-list">
                ${PROJECTS.map((pr) => `
                  <button class="pg-proj-card${pr.id === state.selectedProj ? ' active' : ''}" data-pg-proj="${pr.id}" type="button" style="--pr-col:${pr.accent}">
                    <div class="pg-proj-top">
                      <span class="pg-proj-tag">${pr.tag}</span>
                      <span class="pg-proj-metric">${pr.metric}</span>
                    </div>
                    <div class="pg-proj-title">${pr.title}</div>
                    <div class="pg-proj-zh">${pr.titleZh}</div>
                  </button>
                `).join('')}
              </div>

              <!-- Shared-Element Right Detail Canvas -->
              <div class="pg-inspector" id="pg-inspector">
                <div class="pg-insp-hero" id="pg-insp-hero">
                  <span class="pg-insp-badge" id="pg-insp-badge">OPTICS 5.1</span>
                  <div class="pg-insp-lens" aria-hidden="true"></div>
                  <h3 class="pg-insp-title" id="pg-insp-title">Liquid Glass Toolbar</h3>
                </div>
                <p class="pg-insp-desc" id="pg-insp-desc">${PROJECTS[0].desc}</p>
                <pre class="pg-insp-code" id="pg-insp-code">${PROJECTS[0].code}</pre>
                <div class="pg-insp-foot">
                  <span class="pg-insp-mode-pill" id="pg-insp-mode-pill">● Spring FLIP Active</span>
                  <button class="oai-btn primary" id="pg-run-audit" type="button" style="height:30px;font-size:12px">Run Motion Pulse</button>
                </div>
              </div>
            </div>
          </div>

          <!-- TAB 2: AGENT (9.2 Thinking Trace Fold + 9.4 Cursor Diff Accept + 9.6 Tool Morph) -->
          <div class="pg-view" data-pg-view="agent">
            <div class="pg-agent-grid">
              <!-- Left: Thinking Trace Seamless Fold -->
              <div class="pg-agent-card">
                <button class="pg-trace-hdr" id="pg-trace-toggle" type="button">
                  <span class="pg-trace-left">
                    <span class="pg-trace-dot"></span>
                    <span id="pg-trace-lbl">Thinking · 3 steps (click to fold)</span>
                  </span>
                  <span class="pg-trace-chev" id="pg-trace-chev">▾</span>
                </button>
                <div class="pg-trace-body open" id="pg-trace-body">
                  <div class="pg-trace-inner">
                    <div>1. Audit layout shifts across shared cards</div>
                    <div>2. Replace linear 300ms with spring(180, 22)</div>
                    <div>3. Enable GPU transform &amp; interruptible gestures</div>
                  </div>
                </div>
                <div class="pg-agent-answer">
                  <strong>Aura Agent</strong>
                  <p>Click the header above to feel zero-jump folding, or accept the proposed FLIP patch on the right.</p>
                </div>
              </div>

              <!-- Right: Cursor Inline Diff Accept -->
              <div class="pg-diff-card">
                <div class="pg-diff-hdr">
                  <span>transition.ts</span>
                  <button class="pg-diff-btn" id="pg-diff-accept" type="button">Accept ⌘⏎</button>
                </div>
                <div class="pg-diff-code">
                  <div class="pg-diff-ctx">01  export const morph = (el) =&gt; {</div>
                  <div class="pg-diff-del" id="pg-diff-del">02 -  el.style.transition = 'all 0.3s linear';</div>
                  <div class="pg-diff-add" id="pg-diff-add1">02 +  el.animate([{ transform: from },</div>
                  <div class="pg-diff-add" id="pg-diff-add2">03 +    { transform: 'none' }], { easing: APPLE });</div>
                  <div class="pg-diff-ctx">04  };</div>
                </div>
              </div>
            </div>
          </div>

          <!-- TAB 3: PHYSICS (3.2 Velocity-Tilt Slider + Tactile Controls) -->
          <div class="pg-view" data-pg-view="audio">
            <div class="pg-phys-panel">
              <div class="pg-phys-head">
                <div>
                  <div style="font-size:12px;font-family:var(--font-mono);color:var(--active-accent);font-weight:600">VELOCITY TILT · 3.2</div>
                  <div style="font-size:16px;font-weight:600;margin-top:2px" data-pg-i18n="sliderTitle">Drag quickly to feel physical inertia tilt</div>
                </div>
                <div class="pg-phys-val" id="pg-slider-readout">68%</div>
              </div>

              <div class="pg-vel-slider-wrap" id="pg-vel-wrap">
                <div class="pg-vel-track" id="pg-vel-track">
                  <div class="pg-vel-fill" id="pg-vel-fill" style="width:68%"></div>
                  <div class="pg-vel-knob" id="pg-vel-knob" style="left:68%"></div>
                </div>
              </div>

              <div class="pg-phys-caption" id="pg-phys-caption">
                Continuity● ON: Slider body physically leans into drag velocity and springs back on release. Flip switch OFF to feel dead linear drag.
              </div>
            </div>
          </div>
        </div>

        <!-- 3.4 Gaussian Magnification Bottom Dock -->
        <div class="pg-dock-wrap">
          <div class="pg-dock" id="pg-dock">
            ${DOCK_ITEMS.map((d) => `
              <button class="pg-dock-item" data-dock-key="${d.key}" type="button" style="--dk:${d.color}" title="${d.label}">
                <span class="pg-dock-ico">${d.icon}</span>
                <span class="pg-dock-tip">${d.label}</span>
              </button>
            `).join('')}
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

  function pulseIsland(msg, holdMs = 1700) {
    islandTxt.textContent = msg;
    islandEl.classList.add('expanded');
    clearTimeout(islandTimer);
    islandTimer = setTimeout(() => {
      islandEl.classList.remove('expanded');
      islandTxt.textContent = state.continuity ? 'Aura Ready · 60fps' : 'Default AI · Stepped';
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
      : (isZh ? '普通 AI · 硬切' : 'DEFAULT AI · OFF');

    const modePill = host.querySelector('#pg-insp-mode-pill');
    if (modePill) {
      modePill.textContent = state.continuity
        ? (isZh ? '● 60fps 物理连续已开启' : '● Spring FLIP Active')
        : (isZh ? '○ 普通 AI 瞬移硬切' : '○ Stepped Hard Cut');
    }

    if (!silent) {
      foley.playToggle(state.continuity);
      pulseIsland(state.continuity
        ? (isZh ? '已开启 Continuity● 物理引擎' : 'Continuity● Physics Engaged')
        : (isZh ? '已降级为普通 AI 硬切' : 'Downgraded to Default AI'), 1500);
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

  function selectProject(projId) {
    const pr = PROJECTS.find((p) => p.id === projId);
    if (!pr) return;
    state.selectedProj = projId;
    host.querySelectorAll('.pg-proj-card').forEach((c) => {
      c.classList.toggle('active', c.dataset.pgProj === projId);
    });

    if (state.continuity) {
      inspector.classList.remove('morph-pop');
      void inspector.offsetWidth;
      inspector.classList.add('morph-pop');
    }

    const isZh = getLang() === 'zh';
    host.querySelector('#pg-insp-hero').style.setProperty('--hero-col', pr.accent);
    host.querySelector('#pg-insp-badge').textContent = pr.tag;
    host.querySelector('#pg-insp-title').textContent = isZh ? `${pr.title} · ${pr.titleZh}` : pr.title;
    host.querySelector('#pg-insp-desc').textContent = isZh ? pr.descZh : pr.desc;
    host.querySelector('#pg-insp-code').textContent = pr.code;
    foley.playTick(1440);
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

  // Master Dieter Rams Switch Click / Keyboard
  ramsBtn.addEventListener('click', () => setContinuity(!state.continuity));
  ramsBtn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setContinuity(!state.continuity);
    }
  });

  // Dynamic Island Click
  islandEl.addEventListener('click', () => {
    foley.playTick(1520);
    if (islandEl.classList.contains('expanded')) {
      islandEl.classList.remove('expanded');
      islandTxt.textContent = state.continuity ? 'Aura Ready · 60fps' : 'Default AI · Stepped';
    } else {
      pulseIsland(state.continuity ? 'Liquid Spring · 120Hz Ready' : 'Static Pop-In Banner', 2200);
    }
  });

  // Segmented Tabs
  segWrap.querySelectorAll('.pg-seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => setTab(btn.dataset.pgTab));
  });

  // Workspace Project Cards + Run Motion Pulse
  host.querySelectorAll('.pg-proj-card').forEach((c) => {
    c.addEventListener('click', () => selectProject(c.dataset.pgProj));
  });
  host.querySelector('#pg-run-audit').addEventListener('click', () => {
    foley.playChime();
    pulseIsland(state.continuity ? 'Refracting 56 Live Physics ✓' : 'Instant Static Update', 2000);
  });

  // Agent Tab Controls
  host.querySelector('#pg-trace-toggle').addEventListener('click', () => setTraceOpen(!state.traceOpen));
  host.querySelector('#pg-diff-accept').addEventListener('click', () => setDiffAccepted(!state.diffAccepted));

  // 3.2 Velocity-Tilt Slider
  const velWrap = host.querySelector('#pg-vel-wrap');
  const velTrack = host.querySelector('#pg-vel-track');
  const velFill = host.querySelector('#pg-vel-fill');
  const velKnob = host.querySelector('#pg-vel-knob');
  const velOut = host.querySelector('#pg-slider-readout');
  let velDrag = false;
  let lastX = 0;

  const updateVelSlider = (clientX) => {
    const r = velTrack.getBoundingClientRect();
    if (r.width <= 0) return;
    const pct = Math.max(4, Math.min(98, ((clientX - r.left) / r.width) * 100));
    const dx = clientX - lastX;
    lastX = clientX;
    state.sliderVal = Math.round(pct);
    velFill.style.width = `${pct.toFixed(1)}%`;
    velKnob.style.left = `${pct.toFixed(1)}%`;
    velOut.textContent = `${state.sliderVal}%`;
    if (state.continuity) {
      const tilt = Math.max(-7, Math.min(7, dx * 0.42));
      velWrap.style.transform = `rotate(${tilt.toFixed(2)}deg) scaleY(${(1 - Math.abs(tilt) * 0.012).toFixed(3)})`;
    } else {
      velWrap.style.transform = 'none';
    }
    foley.playScrub();
  };

  velTrack.addEventListener('pointerdown', (e) => {
    velDrag = true;
    lastX = e.clientX;
    velTrack.setPointerCapture(e.pointerId);
    updateVelSlider(e.clientX);
  });
  velTrack.addEventListener('pointermove', (e) => { if (velDrag) updateVelSlider(e.clientX); });
  const endVel = () => {
    if (!velDrag) return;
    velDrag = false;
    velWrap.style.transform = 'rotate(0deg) scaleY(1)';
  };
  velTrack.addEventListener('pointerup', endVel);
  velTrack.addEventListener('pointercancel', endVel);

  // 3.4 Gaussian Magnification Bottom Dock
  const dock = host.querySelector('#pg-dock');
  const dockItems = [...dock.querySelectorAll('.pg-dock-item')];
  dock.addEventListener('pointermove', (e) => {
    if (!state.continuity) {
      dockItems.forEach((it) => { it.style.transform = 'none'; });
      return;
    }
    dockItems.forEach((it) => {
      const r = it.getBoundingClientRect();
      const cx = r.left + r.width * 0.5;
      const dist = Math.abs(e.clientX - cx);
      const boost = Math.exp(-(dist * dist) / (2 * 54 * 54));
      const sc = 1 + boost * 0.44;
      const ty = -boost * 11;
      it.style.transform = `translateY(${ty.toFixed(1)}px) scale(${sc.toFixed(3)})`;
    });
  });
  dock.addEventListener('pointerleave', () => {
    dockItems.forEach((it) => { it.style.transform = ''; });
  });
  dockItems.forEach((it) => {
    it.addEventListener('click', () => {
      const k = it.dataset.dockKey;
      if (k === 'workspace' || k === 'agent' || k === 'audio') setTab(k);
      else if (k === 'audit') pulseIsland(state.continuity ? 'Audit: 0 Layout Shifts ✓' : 'Audit Done', 1800);
      else if (k === 'diff') { setTab('agent'); setDiffAccepted(!state.diffAccepted); }
    });
  });

  // One-Click Auto-Compare Tour (first runs in Default AI OFF, then flips Dieter Rams Switch ON & replays!)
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
    tourBtn.innerHTML = `<span>■</span><span>${isZh ? '停止演示' : 'Stop Tour'}</span>`;

    const seq = [
      [0,     () => { setContinuity(false); setTab('workspace'); selectProject('glass'); }],
      [900,   () => { selectProject('voice'); pulseIsland(isZh ? '普通 AI：僵硬硬切' : 'Default AI: Hard Blink', 1100); }],
      [2100,  () => { setTab('agent'); setTraceOpen(true); setDiffAccepted(false); }],
      [3100,  () => { setTraceOpen(false); setDiffAccepted(true); }],
      // Flip Dieter Rams Physical Switch ON!
      [4400,  () => { setContinuity(true); setTab('workspace'); selectProject('glass'); }],
      [5600,  () => { selectProject('voice'); pulseIsland(isZh ? 'Continuity●：60fps 物理连续' : 'Continuity●: 60fps Fluid Spring', 1500); }],
      [6900,  () => { selectProject('diff'); }],
      [8100,  () => { setTab('agent'); setTraceOpen(true); setDiffAccepted(false); }],
      [9300,  () => { setTraceOpen(false); setDiffAccepted(true); }],
      [10800, () => { setTab('workspace'); selectProject('glass'); stopTour(); }],
    ];
    seq.forEach(([ms, fn]) => { tourTimers.push(setTimeout(fn, ms)); });
  });

  function syncLang() {
    const isZh = getLang() === 'zh';
    const dict = {
      eyebrow: isZh ? '整机试玩台 · LIVE PLAYGROUND' : 'LIVE PLAYGROUND · FULL-APP DEMO',
      title: isZh ? '在一台完整微产品里，亲手拨开手感差距。' : 'Feel the difference in one real app.',
      sub: isZh
        ? '拨动右侧博朗实体总开关，一键在「普通 AI 硬切」与「7 项 Continuity● 物理连续性」之间实时切换；也可以点「自动对比演示」直接一镜到底录屏。'
        : 'Flip the physical Dieter Rams master switch to compare naive Default AI hard cuts against 7 live Continuity● physics working together.',
      tour: isZh ? '自动对比演示 (11s)' : 'Auto-Compare Tour',
      sliderTitle: isZh ? '快速拖拽滑块，感受速度倾斜与回弹阻尼' : 'Drag quickly to feel physical inertia tilt',
    };
    host.querySelectorAll('[data-pg-i18n]').forEach((el) => {
      if (dict[el.dataset.pgI18n]) el.textContent = dict[el.dataset.pgI18n];
    });
    if (!state.tourRunning) {
      tourBtn.innerHTML = `<span>▶</span><span data-pg-i18n="tour">${dict.tour}</span>`;
    }
    setContinuity(state.continuity, { silent: true });
    selectProject(state.selectedProj);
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
