import './styles.css';
import { initElevatePhysics, pulseElevateLayer, stepElevatePhysics } from './spring.js';

const STAYS = [
  {
    id: 0,
    name: '岚山溪谷温泉别院',
    loc: '京都 右京区',
    price: 3280,
    rating: '4.96',
    photo: './photos/kyoto-onsen.jpg',
    dates: '12月12日 — 14日',
  },
  {
    id: 1,
    name: '圣托里尼白崖悬海墅',
    loc: '爱琴海 伊亚',
    price: 4150,
    rating: '4.98',
    photo: './photos/mediterranean-villa.jpg',
    dates: '12月19日 — 21日',
  },
];

const ELEVATION_META = [
  { idx: 4, code: 'Z4', dp: 56, zIndex: 40, name: '系统通知胶囊', token: 'z-index: 40  /  Toast' },
  { idx: 3, code: 'Z3', dp: 36, zIndex: 30, name: '交互预订浮层', token: 'z-index: 30  /  Modal Sheet' },
  { idx: 2, code: 'Z2', dp: 20, zIndex: 20, name: '悬浮毛玻璃底栏', token: 'z-index: 20  /  Glass Dock' },
  { idx: 1, code: 'Z1', dp: 8, zIndex: 10, name: '悬浮评分与收藏', token: 'z-index: 10  /  Card Badges' },
  { idx: 0, code: 'Z0', dp: 0, zIndex: 0, name: '基础信息流画布', token: 'z-index: 0  /  Base Feed' },
];

const ICON_EYE_ON = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`;
const ICON_EYE_OFF = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>`;
const ICON_HEART = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;
const ICON_STAR = `<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
const ICON_CHECK = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;

async function boot() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="el-shell">
      <section class="el-stage" id="el-stage">
        <header class="el-topbar">
          <div class="el-brand-wrap">
            <span class="el-wordmark">ELEVATE</span>
            <span class="el-submark">真实界面 3D 层析透视器</span>
          </div>

          <div class="el-mode-switch" role="tablist">
            <button type="button" class="el-mode-btn active" data-mode="2d">2D 实机交互</button>
            <button type="button" class="el-mode-btn" data-mode="3d">3D 层析透视</button>
          </div>

          <div class="el-top-actions">
            <button type="button" id="btn-xray" class="el-chip-btn">X 光标尺</button>
            <button type="button" id="btn-reset" class="el-chip-btn">复位</button>
          </div>
        </header>

        <div class="el-rig" id="el-rig">
          <div class="el-floor-shadow"></div>

          <!-- Z0 (0 dp): Base Real Interactive Feed -->
          <div class="el-plane" data-plane="0">
            <div class="el-plane-tag tnum">Z0  0 dp</div>
            <div class="sol-base">
              <div class="sol-statusbar">
                <span class="tnum">09:41</span>
                <div class="sol-island"></div>
                <span>5G</span>
              </div>
              <div class="sol-header">
                <span class="sol-app-title">SOLIS</span>
                <span class="sol-date-pill tnum" id="sol-hdr-date">12月12日 — 14日</span>
              </div>
              <div class="sol-filters">
                <button type="button" class="sol-filter-btn active" data-filter="0">全部精选</button>
                <button type="button" class="sol-filter-btn" data-filter="1">京都温泉</button>
                <button type="button" class="sol-filter-btn" data-filter="2">爱琴海崖</button>
              </div>
              <div class="sol-feed">
                ${STAYS.map(
                  (s) => `
                  <article class="sol-card" data-stay="${s.id}">
                    <div class="sol-photo-wrap">
                      <img class="sol-photo" src="${s.photo}" alt="${s.name}" draggable="false" />
                    </div>
                    <div class="sol-card-meta">
                      <span class="sol-card-name">${s.name}</span>
                      <span class="sol-card-loc">${s.loc}</span>
                    </div>
                  </article>
                `
                ).join('')}
              </div>
            </div>
          </div>

          <!-- Z1 (8 dp): Elevated Photo Badges & Clickable Heart Buttons -->
          <div class="el-plane" data-plane="1">
            <div class="el-plane-tag tnum" style="top:162px">Z1  8 dp</div>
            <div class="sol-badge-layer">
              <div class="sol-rating-pill tnum" style="top:156px">${ICON_STAR} 4.96</div>
              <button type="button" class="sol-heart-btn is-liked" data-heart="0" style="top:152px" aria-label="收藏京都温泉">${ICON_HEART}</button>
              <div class="sol-price-pill tnum" style="top:304px">¥3,280 / 晚</div>

              <div class="sol-rating-pill tnum" style="top:404px">${ICON_STAR} 4.98</div>
              <button type="button" class="sol-heart-btn" data-heart="1" style="top:400px" aria-label="收藏爱琴海崖">${ICON_HEART}</button>
              <div class="sol-price-pill tnum" style="top:552px">¥4,150 / 晚</div>
            </div>
          </div>

          <!-- Z2 (20 dp): Floating Frosted Glass Navigation Dock -->
          <div class="el-plane" data-plane="2">
            <div class="el-plane-tag tnum" style="top:auto;bottom:34px">Z2  20 dp</div>
            <nav class="sol-nav-dock" id="sol-nav-dock">
              <button type="button" class="sol-nav-btn active" data-nav="0">探索</button>
              <button type="button" class="sol-nav-btn" data-nav="1">心愿单</button>
              <button type="button" class="sol-nav-btn" data-nav="2">行程</button>
              <button type="button" class="sol-nav-btn" data-nav="3">我的</button>
            </nav>
          </div>

          <!-- Z3 (36 dp): Live Interactive Booking Modal Sheet -->
          <div class="el-plane" data-plane="3">
            <div class="el-plane-tag tnum" style="top:auto;bottom:198px">Z3  36 dp</div>
            <div class="sol-sheet" id="sol-sheet">
              <div class="sol-sheet-handle"></div>
              <div class="sol-sheet-head">
                <span class="sol-sheet-title" id="sheet-title">岚山溪谷温泉别院</span>
                <span class="sol-sheet-dates tnum" id="sheet-dates">12月12日 — 14日</span>
              </div>
              <div class="sol-sheet-row">
                <div class="sol-stepper">
                  <button type="button" class="sol-step-btn" id="btn-minus">−</button>
                  <span class="sol-nights-val tnum" id="val-nights">2 晚</span>
                  <button type="button" class="sol-step-btn" id="btn-plus">+</button>
                </div>
                <span class="sol-total-price tnum" id="val-total">¥6,560</span>
              </div>
              <button type="button" class="sol-book-cta" id="btn-book">确认预订</button>
            </div>
          </div>

          <!-- Z4 (56 dp): Floating Top System Confirmation Toast -->
          <div class="el-plane" data-plane="4">
            <div class="el-plane-tag tnum" style="top:66px">Z4  56 dp</div>
            <div class="sol-toast" id="sol-toast">
              <span class="sol-toast-check">${ICON_CHECK}</span>
              <span id="toast-text">已锁定 2 晚  岚山溪谷温泉别院</span>
            </div>
          </div>
        </div>

        <div class="el-bottom-hint">
          <span id="hint-mode" class="el-bottom-strong">2D 实机交互</span>
          <span id="hint-copy">3D 展开态下所有卡片、加减晚数与预订按钮仍可直接点击</span>
        </div>
      </section>

      <aside class="el-rail">
        <div class="el-rail-top">
          <div>
            <div class="el-sec-head">
              <h2 class="el-sec-title">实时 DOM 层级树</h2>
              <span class="el-sec-meta tnum" id="meta-vis">5 / 5 激活</span>
            </div>
            <div class="el-layer-list" id="layer-list"></div>
          </div>

          <div class="el-tokens">
            <div class="el-sec-head" style="padding:0">
              <h2 class="el-sec-title">光学与空间参数</h2>
              <span class="el-sec-meta">实时写入 DOM</span>
            </div>

            <div class="el-slider-row">
              <div class="el-slider-top">
                <span class="el-lbl">Z 轴层间距</span>
                <span class="el-val tnum" id="val-spacing">1.00×</span>
              </div>
              <input id="rng-spacing" class="el-range" type="range" min="50" max="165" value="100" />
            </div>

            <div class="el-slider-row">
              <div class="el-slider-top">
                <span class="el-lbl">物理投影落差</span>
                <span class="el-val tnum" id="val-shadow">100%</span>
              </div>
              <input id="rng-shadow" class="el-range" type="range" min="20" max="180" value="100" />
            </div>

            <div class="el-slider-row">
              <div class="el-slider-top">
                <span class="el-lbl">毛玻璃折射模糊</span>
                <span class="el-val tnum" id="val-blur">22 px</span>
              </div>
              <input id="rng-blur" class="el-range" type="range" min="0" max="42" value="22" />
            </div>
          </div>
        </div>

        <div class="el-rail-footer">
          <span>拖动空白处 3D 绕看</span>
          <span class="tnum" id="meta-angle">+0°  +0°</span>
        </div>
      </aside>
    </div>
  `;

  const state = {
    mode: '2d', // '2d' | '3d'
    xray: false,
    rotY: 0,
    rotX: 0,
    spacingMul: 1.0,
    shadowGain: 1.0,
    blurPx: 22,
    hoveredIdx: -1,
    visMask: 0b11111,
    stayId: 0,
    nights: 2,
    liked: [true, false],
    navIdx: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
  };

  initElevatePhysics();

  const stageEl = document.getElementById('el-stage');
  const rigEl = document.getElementById('el-rig');
  const planeEls = Array.from(document.querySelectorAll('.el-plane'));
  const layerListEl = document.getElementById('layer-list');
  const metaVis = document.getElementById('meta-vis');
  const metaAngle = document.getElementById('meta-angle');
  const hintMode = document.getElementById('hint-mode');
  const btnXray = document.getElementById('btn-xray');
  const rngSpacing = document.getElementById('rng-spacing');
  const valSpacing = document.getElementById('val-spacing');
  const rngShadow = document.getElementById('rng-shadow');
  const valShadow = document.getElementById('val-shadow');
  const rngBlur = document.getElementById('rng-blur');
  const valBlur = document.getElementById('val-blur');

  const sheetTitle = document.getElementById('sheet-title');
  const sheetDates = document.getElementById('sheet-dates');
  const hdrDate = document.getElementById('sol-hdr-date');
  const valNights = document.getElementById('val-nights');
  const valTotal = document.getElementById('val-total');
  const toastText = document.getElementById('toast-text');
  const solSheet = document.getElementById('sol-sheet');
  const solDock = document.getElementById('sol-nav-dock');
  const solToast = document.getElementById('sol-toast');
  const badgePills = Array.from(document.querySelectorAll('.sol-rating-pill, .sol-heart-btn, .sol-price-pill'));

  function renderLayerList() {
    layerListEl.innerHTML = ELEVATION_META.map((m) => {
      const isVis = ((state.visMask >> m.idx) & 1) !== 0;
      const isHov = state.hoveredIdx === m.idx;
      return `
        <div class="el-layer-row${isHov ? ' is-hovered' : ''}${isVis ? '' : ' is-hidden'}" data-idx="${m.idx}">
          <span class="el-layer-code tnum">${m.code}</span>
          <div class="el-layer-info">
            <span class="el-layer-name">${m.name}</span>
            <span class="el-layer-token tnum">${m.token}</span>
          </div>
          <span class="el-layer-dp tnum" data-dp="${m.idx}">${m.dp} dp</span>
          <button type="button" class="el-eye-btn" data-eye="${m.idx}" aria-label="切换图层显示">
            ${isVis ? ICON_EYE_ON : ICON_EYE_OFF}
          </button>
        </div>
      `;
    }).join('');

    layerListEl.querySelectorAll('.el-layer-row').forEach((row) => {
      const idx = Number(row.dataset.idx);
      row.addEventListener('pointerenter', () => {
        state.hoveredIdx = idx;
        syncHoverClasses();
      });
      row.addEventListener('pointerleave', () => {
        if (state.hoveredIdx === idx) {
          state.hoveredIdx = -1;
          syncHoverClasses();
        }
      });
    });

    layerListEl.querySelectorAll('.el-eye-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const idx = Number(btn.dataset.eye);
        state.visMask ^= 1 << idx;
        renderLayerList();
        syncUI();
      });
    });
  }

  function syncHoverClasses() {
    layerListEl.querySelectorAll('.el-layer-row').forEach((row) => {
      row.classList.toggle('is-hovered', Number(row.dataset.idx) === state.hoveredIdx);
    });
    planeEls.forEach((p) => {
      p.classList.toggle('is-hovered', Number(p.dataset.plane) === state.hoveredIdx);
    });
  }

  function syncAppContent() {
    const stay = STAYS[state.stayId];
    const total = stay.price * state.nights;
    sheetTitle.textContent = stay.name;
    sheetDates.textContent = stay.dates;
    hdrDate.textContent = stay.dates;
    valNights.textContent = `${state.nights} 晚`;
    valTotal.textContent = `¥${total.toLocaleString('en-US')}`;
    toastText.textContent = `已锁定 ${state.nights} 晚  ${stay.name}`;

    document.querySelectorAll('.sol-heart-btn').forEach((btn) => {
      const id = Number(btn.dataset.heart);
      btn.classList.toggle('is-liked', Boolean(state.liked[id]));
    });
    document.querySelectorAll('.sol-nav-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.nav) === state.navIdx);
    });
  }

  function syncUI() {
    stageEl.classList.toggle('is-3d', state.mode === '3d');
    stageEl.classList.toggle('is-xray', state.xray);
    btnXray.classList.toggle('active', state.xray);

    document.querySelectorAll('.el-mode-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.mode === state.mode);
    });

    let vis = 0;
    for (let i = 0; i < 5; i++) if ((state.visMask >> i) & 1) vis++;
    metaVis.textContent = `${vis} / 5 激活`;

    hintMode.textContent = state.mode === '3d' ? '3D 层析透视' : '2D 实机交互';

    rngSpacing.value = String(Math.round(state.spacingMul * 100));
    valSpacing.textContent = `${state.spacingMul.toFixed(2)}×`;

    rngShadow.value = String(Math.round(state.shadowGain * 100));
    valShadow.textContent = `${Math.round(state.shadowGain * 100)}%`;

    rngBlur.value = String(Math.round(state.blurPx));
    valBlur.textContent = `${Math.round(state.blurPx)} px`;
    document.documentElement.style.setProperty('--glass-blur', `${state.blurPx}px`);

    syncAppContent();
    syncHoverClasses();
  }

  function setMode(m) {
    state.mode = m;
    if (m === '3d') {
      if (Math.abs(state.rotY) < 8) {
        state.rotY = -36;
        state.rotX = 12;
      }
    } else {
      state.rotY = 0;
      state.rotX = 0;
      state.hoveredIdx = -1;
    }
    syncUI();
  }

  // Wire live interactive DOM actions inside the floating 3D planes!
  document.querySelectorAll('.sol-card').forEach((card) => {
    card.addEventListener('click', () => {
      state.stayId = Number(card.dataset.stay);
      pulseElevateLayer(3, 210);
      pulseElevateLayer(4, 160);
      syncAppContent();
    });
  });

  document.querySelectorAll('.sol-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.sol-filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const f = Number(btn.dataset.filter);
      if (f === 1) state.stayId = 0;
      if (f === 2) state.stayId = 1;
      pulseElevateLayer(0, 90);
      pulseElevateLayer(3, 180);
      syncAppContent();
    });
  });

  document.querySelectorAll('.sol-heart-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = Number(btn.dataset.heart);
      state.liked[id] = !state.liked[id];
      pulseElevateLayer(1, 240);
      syncAppContent();
    });
  });

  document.querySelectorAll('.sol-nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.navIdx = Number(btn.dataset.nav);
      pulseElevateLayer(2, 220);
      syncAppContent();
    });
  });

  document.getElementById('btn-minus').addEventListener('click', () => {
    state.nights = Math.max(1, state.nights - 1);
    pulseElevateLayer(3, 230);
    syncAppContent();
  });

  document.getElementById('btn-plus').addEventListener('click', () => {
    state.nights = Math.min(9, state.nights + 1);
    pulseElevateLayer(3, 260);
    syncAppContent();
  });

  document.getElementById('btn-book').addEventListener('click', () => {
    state.visMask |= 1 << 4;
    pulseElevateLayer(3, -150);
    pulseElevateLayer(4, 340);
    renderLayerList();
    syncUI();
  });

  // Inspector & Topbar controls
  document.querySelectorAll('.el-mode-btn').forEach((b) => {
    b.addEventListener('click', () => setMode(b.dataset.mode));
  });

  btnXray.addEventListener('click', () => {
    state.xray = !state.xray;
    syncUI();
  });

  document.getElementById('btn-reset').addEventListener('click', () => {
    state.spacingMul = 1.0;
    state.shadowGain = 1.0;
    state.blurPx = 22;
    state.visMask = 0b11111;
    state.hoveredIdx = -1;
    state.xray = false;
    state.rotY = state.mode === '3d' ? -36 : 0;
    state.rotX = state.mode === '3d' ? 12 : 0;
    renderLayerList();
    syncUI();
  });

  rngSpacing.addEventListener('input', () => {
    state.spacingMul = Number(rngSpacing.value) / 100;
    syncUI();
  });
  rngShadow.addEventListener('input', () => {
    state.shadowGain = Number(rngShadow.value) / 100;
    syncUI();
  });
  rngBlur.addEventListener('input', () => {
    state.blurPx = Number(rngBlur.value);
    syncUI();
  });

  // Drag empty stage space to orbit 3D gimbal smoothly
  stageEl.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, input, .sol-card')) return;
    state.dragging = true;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    stageEl.setPointerCapture(e.pointerId);
  });

  stageEl.addEventListener('pointermove', (e) => {
    if (!state.dragging) return;
    const dx = e.clientX - state.lastX;
    const dy = e.clientY - state.lastY;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    state.rotY = Math.max(-52, Math.min(52, state.rotY + dx * 0.28));
    state.rotX = Math.max(-24, Math.min(28, state.rotX - dy * 0.24));
  });

  stageEl.addEventListener('pointerup', () => {
    state.dragging = false;
  });

  renderLayerList();
  syncUI();

  let lastTs = performance.now();

  function stepFrame(dt) {
    const out = stepElevatePhysics({
      explodeTarget: state.mode === '3d' ? 1.0 : 0.0,
      spacingMul: state.spacingMul,
      targetRotY: state.rotY,
      targetRotX: state.rotX,
      hoveredIdx: state.hoveredIdx,
      visMask: state.visMask,
      shadowGain: state.shadowGain,
      dt,
    });
    if (!out) return;

    const rY = out[25];
    const rX = out[26];
    const exp = out[27];
    const rigScale = 1.0 - exp * 0.06;
    rigEl.style.transform = `scale(${rigScale.toFixed(4)}) rotateX(${rX.toFixed(2)}deg) rotateY(${rY.toFixed(2)}deg)`;
    metaAngle.textContent = `${rY >= 0 ? '+' : ''}${Math.round(rY)}°  ${rX >= 0 ? '+' : ''}${Math.round(rX)}°`;

    for (let i = 0; i < 5; i++) {
      const z = out[i];
      const px = out[5 + i];
      const op = out[10 + i];
      const blur = out[15 + i];
      const sAlpha = out[20 + i];

      const plane = planeEls[i];
      plane.style.transform = `translate3d(${px.toFixed(2)}px, 0px, ${z.toFixed(2)}px)`;
      plane.style.opacity = op.toFixed(3);
      plane.style.pointerEvents = op < 0.08 ? 'none' : 'none';

      // Apply physically coupled live elevation shadows from RK4 spring physics onto each layer's real UI surface!
      const shY = (6 + i * 4 + exp * 12).toFixed(1);
      const shadowStr = `0 ${shY}px ${blur.toFixed(1)}px rgba(15, 23, 42, ${sAlpha.toFixed(3)})`;
      if (i === 1) {
        for (const el of badgePills) el.style.boxShadow = shadowStr;
      } else if (i === 2) {
        solDock.style.boxShadow = `${shadowStr}, inset 0 1px 0 rgba(255,255,255,0.85)`;
      } else if (i === 3) {
        solSheet.style.boxShadow = `${shadowStr}, inset 0 1px 0 rgba(255,255,255,0.9)`;
      } else if (i === 4) {
        solToast.style.boxShadow = shadowStr;
      }
    }
  }

  let rafId = 0;
  let manualMode = false;
  const loop = (now) => {
    if (manualMode) return;
    const dt = Math.min(0.04, Math.max(0.004, (now - lastTs) / 1000));
    lastTs = now;
    stepFrame(dt);
    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);

  // Deterministic QA & 1080p60 showcase hook
  window.__ELEVATE_DEMO__ = {
    ready: true,
    setManual: (v) => {
      manualMode = Boolean(v);
      if (manualMode) cancelAnimationFrame(rafId);
    },
    setMode,
    setOrbit: (ry, rx) => {
      state.rotY = ry;
      state.rotX = rx;
    },
    setHover: (idx) => {
      state.hoveredIdx = idx;
      syncHoverClasses();
    },
    setXray: (v) => {
      state.xray = Boolean(v);
      syncUI();
    },
    setSpacing: (mul) => {
      state.spacingMul = mul;
      syncUI();
    },
    setShadow: (g) => {
      state.shadowGain = g;
      syncUI();
    },
    setBlur: (px) => {
      state.blurPx = px;
      syncUI();
    },
    selectStay: (id) => {
      state.stayId = id;
      pulseElevateLayer(3, 230);
      pulseElevateLayer(4, 180);
      syncAppContent();
    },
    setNights: (n) => {
      state.nights = n;
      pulseElevateLayer(3, 260);
      syncAppContent();
    },
    confirmBooking: () => {
      pulseElevateLayer(3, -150);
      pulseElevateLayer(4, 340);
      syncAppContent();
    },
    toggleHeart: (id) => {
      state.liked[id] = !state.liked[id];
      pulseElevateLayer(1, 240);
      syncAppContent();
    },
    setNav: (idx) => {
      state.navIdx = idx;
      pulseElevateLayer(2, 220);
      syncAppContent();
    },
    stepVirtual: (dt) => stepFrame(dt),
  };
}

boot();
