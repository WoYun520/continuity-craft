import { easeApple, easeSpring, lerp, clamp, smoothstep, openHoldClose, MAC_CURSOR_DARK, MAC_CURSOR_WHITE } from './math.js';

const DUR = 6.0;

export const DEMOS_7_8 = {
  // 7.1 Command Palette Breadcrumb Drill
  '7.1'(el) {
    el.innerHTML = `
      <div class="d-box" style="width:390px;border-radius:18px;background:#14151B;border:1px solid rgba(255,255,255,.12);box-shadow:0 24px 56px rgba(0,0,0,.55);overflow:hidden">
        <div style="height:46px;padding:0 16px;border-bottom:1px solid rgba(255,255,255,.08);display:flex;align-items:center;gap:8px">
          <span style="font-size:12px;color:#8E8E98">⌘K</span>
          <span class="d-bc" style="padding:3px 9px;border-radius:7px;background:rgba(59,158,255,.18);color:#6EC4FF;font-size:12px;font-weight:600;opacity:0;transform:translateX(-8px)">Appearance ›</span>
          <span class="d-ph" style="font-size:13px;color:#8E8E98">Search commands...</span>
        </div>
        <div class="d-body" style="position:relative;overflow:hidden;height:152px">
          <div class="d-p1" style="position:absolute;inset:0;padding:8px">
            <div style="padding:9px 12px;border-radius:10px;background:rgba(255,255,255,.08);color:#FAFAF8;font-size:13px;font-weight:500;display:flex;justify-content:space-between"><span>Appearance</span><span style="color:#8E8E98">↵</span></div>
            <div style="padding:9px 12px;border-radius:10px;color:#A1A1AA;font-size:13px">Keyboard Shortcuts</div>
            <div style="padding:9px 12px;border-radius:10px;color:#A1A1AA;font-size:13px">Export Design Tokens</div>
          </div>
          <div class="d-p2" style="position:absolute;inset:0;padding:8px">
            <div style="padding:9px 12px;border-radius:10px;background:rgba(59,158,255,.16);color:#FAFAF8;font-size:13px;font-weight:500;display:flex;justify-content:space-between"><span>Gallery Light</span><span style="color:#6EC4FF">Active</span></div>
            <div style="padding:9px 12px;border-radius:10px;color:#A1A1AA;font-size:13px">Velvet Obsidian</div>
          </div>
        </div>
      </div>`;
    const body = el.querySelector('.d-body'), p1 = el.querySelector('.d-p1'), p2 = el.querySelector('.d-p2');
    const bc = el.querySelector('.d-bc'), ph = el.querySelector('.d-ph');
    return (T) => {
      const t = T % DUR;
      const p = openHoldClose(t, 0.9, 0.58, 3.4, 0.58);
      body.style.height = lerp(136, 98, p).toFixed(1) + 'px';
      p1.style.transform = `translateX(${lerp(0, -64, p).toFixed(1)}px)`;
      p1.style.opacity = clamp(1 - p / 0.34);
      p2.style.transform = `translateX(${lerp(64, 0, p).toFixed(1)}px)`;
      p2.style.opacity = clamp((p - 0.44) / 0.56);
      bc.style.opacity = clamp((p - 0.25) / 0.55);
      bc.style.transform = `translateX(${lerp(-10, 0, p).toFixed(1)}px)`;
      ph.textContent = p > 0.45 ? 'Choose surface theme...' : 'Search commands...';
    };
  },

  // 7.2 Safe-Triangle Submenu Hover Intent
  '7.2'(el) {
    el.innerHTML = `
      <div style="position:relative;width:440px;height:230px">
        <div style="position:absolute;left:24px;top:24px;width:170px;padding:6px;border-radius:14px;background:#FFFFFF;border:1px solid rgba(13,13,15,.11);box-shadow:0 16px 34px -16px rgba(0,0,0,.18)">
          <div style="padding:8px 11px;border-radius:9px;font-size:13px;color:#6E6E78">New File</div>
          <div style="padding:8px 11px;border-radius:9px;font-size:13px;font-weight:600;background:#0D0D0F;color:#FAFAF8;display:flex;justify-content:space-between"><span>Export As</span><span>›</span></div>
          <div style="padding:8px 11px;border-radius:9px;font-size:13px;color:#6E6E78">Preferences</div>
          <div style="padding:8px 11px;border-radius:9px;font-size:13px;color:#6E6E78">Archive</div>
        </div>
        <div style="position:absolute;left:212px;top:46px;width:184px;padding:6px;border-radius:14px;background:#FFFFFF;border:1px solid rgba(13,13,15,.11);box-shadow:0 16px 34px -16px rgba(0,0,0,.18)">
          <div style="padding:8px 11px;border-radius:9px;font-size:13px;color:#6E6E78">PNG Sequence</div>
          <div style="padding:8px 11px;border-radius:9px;font-size:13px;color:#6E6E78">MP4 · 60fps</div>
          <div class="d-sub" style="padding:8px 11px;border-radius:9px;font-size:13px;font-weight:600;color:#0D0D0F">Design Tokens</div>
        </div>
        <svg width="440" height="230" style="position:absolute;inset:0;pointer-events:none">
          <polygon class="d-tri" points="105,82 212,46 212,166" fill="rgba(59,158,255,0.16)" stroke="#3B9EFF" stroke-width="1.5" stroke-dasharray="4 3"/>
        </svg>
        <div class="d-cur" style="position:absolute">${MAC_CURSOR_DARK}</div>
      </div>`;
    const tri = el.querySelector('.d-tri'), cur = el.querySelector('.d-cur'), sub = el.querySelector('.d-sub');
    return (T) => {
      const t = T % DUR;
      const p = openHoldClose(t, 0.7, 1.5, 3.2, 1.4);
      const cx = lerp(102, 272, p);
      const cy = lerp(82, 134, p);
      cur.style.left = cx + 'px';
      cur.style.top = cy + 'px';
      const inZone = p > 0.06 && p < 0.72;
      tri.style.opacity = inZone ? 1 : 0.25;
      tri.setAttribute('points', `${Math.min(cx, 200).toFixed(1)},${cy.toFixed(1)} 212,46 212,168`);
      sub.style.background = p > 0.78 ? 'rgba(59,158,255,0.16)' : 'transparent';
      sub.style.color = p > 0.78 ? '#0284C7' : '#0D0D0F';
    };
  },

  // 7.3 Snap-to-Grid Alignment Guides
  '7.3'(el) {
    el.innerHTML = `
      <div style="position:relative;width:480px;height:260px">
        <div style="position:absolute;left:56px;top:66px;width:136px;height:126px;border-radius:16px;background:#FFFFFF;border:1px solid rgba(13,13,15,.12);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;color:#72727C">Layer A</div>
        <div class="d-guide-h" style="position:absolute;left:32px;right:32px;top:66px;height:1px;background:#F43F5E;opacity:0"></div>
        <div class="d-guide-b" style="position:absolute;left:32px;right:32px;top:192px;height:1px;background:#F43F5E;opacity:0"></div>
        <div class="d-gap" style="position:absolute;left:192px;top:129px;width:24px;height:1px;background:#3B9EFF;opacity:0">
          <span style="position:absolute;top:-22px;left:50%;transform:translateX(-50%);padding:2px 6px;border-radius:6px;background:#3B9EFF;color:#FFF;font-size:10px;font-weight:600">24</span>
        </div>
        <div class="d-card" style="position:absolute;width:136px;height:126px;border-radius:16px;background:#0D0D0F;color:#FAFAF8;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;box-shadow:0 16px 32px -14px rgba(0,0,0,.35)">Layer B</div>
      </div>`;
    const card = el.querySelector('.d-card'), gh = el.querySelector('.d-guide-h'), gb = el.querySelector('.d-guide-b'), gap = el.querySelector('.d-gap');
    return (T) => {
      const t = T % DUR;
      const p = openHoldClose(t, 0.7, 1.1, 3.5, 1.1);
      // Magnetic snap near p=1
      const snapped = p > 0.86 ? 1 : p;
      const x = lerp(288, 216, snapped);
      const y = lerp(110, 66, snapped);
      card.style.left = x.toFixed(1) + 'px';
      card.style.top = y.toFixed(1) + 'px';
      const locked = snapped >= 0.99 ? 1 : 0;
      gh.style.opacity = gb.style.opacity = gap.style.opacity = locked;
    };
  },

  // 7.4 Elastic Pull-to-Refresh Droplet
  '7.4'(el) {
    const uid = 'ptr-' + Math.random().toString(36).slice(2, 7);
    el.innerHTML = `
      <svg style="position:absolute;width:0;height:0"><defs><filter id="${uid}"><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="g"/><feComposite in="SourceGraphic" in2="g" operator="atop"/></filter></defs></svg>
      <div style="position:relative;width:300px;height:270px;border-radius:26px;background:#14151B;border:1px solid rgba(255,255,255,.10);overflow:hidden">
        <div style="position:absolute;inset:0;filter:url(#${uid})">
          <div style="position:absolute;left:50%;top:-14px;width:44px;height:28px;transform:translateX(-50%);border-radius:99px;background:#3B9EFF"></div>
          <div class="d-drop" style="position:absolute;left:50%;top:12px;width:32px;height:32px;transform:translateX(-50%);border-radius:99px;background:#3B9EFF"></div>
        </div>
        <svg class="d-spin" width="18" height="18" viewBox="0 0 24 24" style="position:absolute;left:50%;top:28px;transform:translate(-50%,-50%);opacity:0">
          <circle cx="12" cy="12" r="8" fill="none" stroke="#FAFAF8" stroke-width="2.5" stroke-dasharray="34 18" stroke-linecap="round"/>
        </svg>
        <div class="d-feed" style="position:absolute;left:14px;right:14px;top:18px;display:flex;flex-direction:column;gap:10px">
          <div style="height:56px;border-radius:14px;background:rgba(255,255,255,.07);padding:12px 14px">
            <div style="width:92px;height:9px;border-radius:99px;background:rgba(255,255,255,.36)"></div>
            <div style="width:168px;height:7px;border-radius:99px;background:rgba(255,255,255,.14);margin-top:9px"></div>
          </div>
          <div style="height:56px;border-radius:14px;background:rgba(255,255,255,.05);padding:12px 14px">
            <div style="width:118px;height:9px;border-radius:99px;background:rgba(255,255,255,.26)"></div>
            <div style="width:140px;height:7px;border-radius:99px;background:rgba(255,255,255,.11);margin-top:9px"></div>
          </div>
          <div style="height:56px;border-radius:14px;background:rgba(255,255,255,.04)"></div>
        </div>
      </div>`;
    const drop = el.querySelector('.d-drop'), feed = el.querySelector('.d-feed'), spin = el.querySelector('.d-spin');
    return (T) => {
      const t = T % DUR;
      const pull = openHoldClose(t, 0.5, 1.0, 3.6, 0.85);
      const y = pull * 64;
      feed.style.transform = `translateY(${y.toFixed(1)}px)`;
      const detached = t >= 1.5 && t <= 3.7;
      drop.style.top = (detached ? 20 : lerp(-12, 26, pull)).toFixed(1) + 'px';
      drop.style.transform = `translateX(-50%) scale(${detached ? 1 : lerp(0.75, 1.08, pull).toFixed(2)})`;
      spin.style.opacity = detached ? 1 : 0;
      spin.style.top = '36px';
      spin.style.transform = `translate(-50%,-50%) rotate(${(T * 360).toFixed(0)}deg)`;
    };
  },

  // 7.5 Multi-Select Marquee Lasso
  '7.5'(el) {
    el.innerHTML = `
      <div style="position:relative;width:430px;height:256px">
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;padding:18px">
          ${['Hero.fig', 'Motion.tsx', 'Glass.glsl', 'Tokens.json', 'Easing.ts', 'Audit.md'].map((name, i) => `
            <div class="d-tile" data-i="${i}" style="height:98px;border-radius:16px;background:#FFFFFF;border:1.5px solid rgba(13,13,15,.09);padding:12px;display:flex;flex-direction:column;justify-content:space-between;transition:transform 180ms cubic-bezier(.22,1.14,.36,1),border-color 140ms ease,background-color 140ms ease">
              <div style="width:26px;height:26px;border-radius:8px;background:#F2F2EE"></div>
              <div style="font-size:12px;font-weight:600;color:#0D0D0F">${name}</div>
            </div>`).join('')}
        </div>
        <div class="d-box" style="position:absolute;border:1.5px solid #3B9EFF;background:rgba(59,158,255,.14);border-radius:6px;pointer-events:none"></div>
        <div class="d-cur" style="position:absolute">${MAC_CURSOR_DARK}</div>
      </div>`;
    const tiles = [...el.querySelectorAll('.d-tile')];
    const box = el.querySelector('.d-box'), cur = el.querySelector('.d-cur');
    return (T) => {
      const t = T % DUR;
      const p = openHoldClose(t, 0.6, 1.35, 3.6, 0.9);
      const x0 = 36, y0 = 34;
      const x1 = lerp(x0, 344, p), y1 = lerp(y0, 198, p);
      const w = x1 - x0, h = y1 - y0;
      box.style.left = x0 + 'px'; box.style.top = y0 + 'px';
      box.style.width = w.toFixed(1) + 'px'; box.style.height = h.toFixed(1) + 'px';
      box.style.opacity = p > 0.03 ? 1 : 0;
      cur.style.left = x1 + 'px'; cur.style.top = y1 + 'px';

      tiles.forEach((tile, i) => {
        const col = i % 3, row = Math.floor(i / 3);
        const tx = 18 + col * 136, ty = 18 + row * 112;
        const hit = p > 0.05 && x1 > tx + 10 && y1 > ty + 10;
        tile.style.borderColor = hit ? '#3B9EFF' : 'rgba(13,13,15,.09)';
        tile.style.background = hit ? 'rgba(59,158,255,.07)' : '#FFFFFF';
        tile.style.transform = hit ? 'scale(0.97)' : 'scale(1)';
      });
    };
  },

  // 7.6 Resizable Split-Pane Divider
  '7.6'(el) {
    el.innerHTML = `
      <div style="width:460px;height:242px;border-radius:18px;background:#14151B;border:1px solid rgba(255,255,255,.11);display:flex;overflow:hidden">
        <div class="d-left" style="padding:16px;background:rgba(255,255,255,.03);display:flex;flex-direction:column;justify-content:space-between;overflow:hidden">
          <div style="font-size:11px;font-weight:600;color:#8E8E98;letter-spacing:.06em">INSPECTOR</div>
          <div class="d-lw" style="font-family:var(--font-mono);font-size:18px;font-weight:600;color:#FAFAF8">180px</div>
        </div>
        <div class="d-div" style="width:12px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.04);border-left:1px solid rgba(255,255,255,.08);border-right:1px solid rgba(255,255,255,.08);flex-shrink:0">
          <div class="d-bar" style="width:3px;height:36px;border-radius:99px;background:#3B9EFF"></div>
        </div>
        <div class="d-right" style="flex:1;padding:16px;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden">
          <div style="font-size:11px;font-weight:600;color:#8E8E98;letter-spacing:.06em">CANVAS STAGE</div>
          <div class="d-rw" style="font-family:var(--font-mono);font-size:18px;font-weight:600;color:#6EC4FF">268px</div>
        </div>
      </div>`;
    const left = el.querySelector('.d-left'), lw = el.querySelector('.d-lw'), rw = el.querySelector('.d-rw'), bar = el.querySelector('.d-bar');
    return (T) => {
      const t = T % DUR;
      const p = openHoldClose(t, 0.6, 1.25, 3.4, 1.25);
      const w = Math.round(lerp(144, 286, p));
      left.style.width = w + 'px';
      lw.textContent = w + 'px';
      rw.textContent = (448 - w) + 'px';
      const moving = (t > 0.6 && t < 1.85) || (t > 3.4 && t < 4.65);
      bar.style.height = moving ? '54px' : '32px';
      bar.style.background = moving ? '#3B9EFF' : 'rgba(255,255,255,0.34)';
    };
  },

  // 8.1 Dieter Rams Physical Toggle (Interactive click)
  '8.1'(el) {
    el.innerHTML = `
      <div style="width:300px;height:186px;border-radius:26px;background:linear-gradient(180deg,#F5F4F0,#E6E5DF);border:1px solid rgba(13,13,15,.12);box-shadow:inset 0 2px 0 rgba(255,255,255,.8),0 22px 44px -22px rgba(0,0,0,.25);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px">
        <div style="display:flex;align-items:center;gap:10px">
          <div class="d-led" style="width:9px;height:9px;border-radius:99px;background:#9A9AA2;transition:background-color 140ms ease,box-shadow 140ms ease"></div>
          <span class="d-lbl" style="font-size:11px;font-weight:700;letter-spacing:.12em;color:#55555E">POWER · OFF</span>
        </div>
        <div class="d-sw" data-interactive="true" style="width:136px;height:66px;padding:6px;border-radius:16px;background:#222328;box-shadow:inset 0 4px 10px rgba(0,0,0,.55);position:relative;cursor:pointer">
          <div class="d-rock" style="position:absolute;top:6px;bottom:6px;width:62px;border-radius:11px;background:linear-gradient(180deg,#FFFFFF,#E4E4E8);box-shadow:0 4px 8px rgba(0,0,0,.45),inset 0 1px 0 #FFF;display:flex;align-items:center;justify-content:center">
            <div style="width:2px;height:20px;border-radius:99px;background:rgba(13,13,15,.22)"></div>
          </div>
        </div>
      </div>`;
    const sw = el.querySelector('.d-sw'), rock = el.querySelector('.d-rock'), led = el.querySelector('.d-led'), lbl = el.querySelector('.d-lbl');
    let manual = null; // { target: 0|1, startVal, startMs, lastMs }
    let curPos = 0;
    sw.addEventListener('click', (e) => {
      e.stopPropagation();
      const now = performance.now();
      const nextTarget = (manual ? manual.target : (curPos > 0.5 ? 1 : 0)) === 1 ? 0 : 1;
      manual = { target: nextTarget, startVal: curPos, startMs: now, lastMs: now };
    });
    return (T, mode = 'after') => {
      const now = performance.now();
      let on;
      if (manual && (now - manual.lastMs) < 4800) {
        const u = clamp((now - manual.startMs) / 260);
        on = lerp(manual.startVal, manual.target, mode === 'before' ? (u > 0.5 ? 1 : 0) : easeSpring(u));
      } else {
        manual = null;
        const t = T % DUR;
        on = openHoldClose(t, 0.9, 0.34, 3.6, 0.34);
        if (mode === 'before') on = on > 0.5 ? 1 : 0;
      }
      curPos = on;
      rock.style.left = lerp(6, 68, on).toFixed(1) + 'px';
      const active = on > 0.55;
      led.style.background = active ? '#10B981' : '#8E8E98';
      led.style.boxShadow = active ? '0 0 12px rgba(16,185,129,0.85)' : 'none';
      lbl.textContent = active ? 'POWER · ON' : 'POWER · OFF';
    };
  },

  // 8.2 Nothing 17×17 Glyph LED Matrix
  '8.2'(el) {
    const cvs = document.createElement('canvas');
    cvs.width = 280;
    cvs.height = 280;
    cvs.style.cssText = 'width:264px;height:264px;display:block;border-radius:999px;background:#111216;border:1px solid rgba(255,255,255,.12);box-shadow:inset 0 0 24px rgba(0,0,0,.85),0 20px 44px rgba(0,0,0,.55)';
    el.appendChild(cvs);
    const ctx = cvs.getContext('2d');
    const N = 17, cx = 140, cy = 140, step = 14;

    return (T) => {
      const t = T % DUR;
      const ph = (t / DUR) * Math.PI * 2;
      ctx.clearRect(0, 0, 280, 280);

      for (let j = 0; j < N; j++) {
        for (let i = 0; i < N; i++) {
          const gx = i - 8, gy = j - 8;
          const r = Math.hypot(gx, gy);
          if (r > 8.15) continue;

          const wave = Math.sin(r * 0.95 - ph * 3.0) * 0.5 + 0.5;
          const pulse = Math.pow(wave, 2.2);
          const isAccent = (i === 13 && j === 4);

          const x = cx + gx * step;
          const y = cy + gy * step;

          ctx.beginPath();
          ctx.arc(x, y, 4.1, 0, Math.PI * 2);
          if (isAccent) {
            ctx.fillStyle = '#D71921';
            ctx.shadowColor = 'rgba(215,25,33,0.85)';
            ctx.shadowBlur = 10;
          } else {
            const alpha = 0.08 + pulse * 0.88;
            ctx.fillStyle = `rgba(244,244,246,${alpha.toFixed(2)})`;
            ctx.shadowColor = pulse > 0.6 ? 'rgba(255,255,255,0.45)' : 'transparent';
            ctx.shadowBlur = pulse > 0.6 ? 6 : 0;
          }
          ctx.fill();
        }
      }
      ctx.shadowBlur = 0;
    };
  },

  // 8.3 Mechanical Keycap Press Matrix (Interactive click)
  '8.3'(el) {
    const keys = ['⌘', '⇧', 'K'];
    el.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;gap:24px">
        <div class="d-toast" style="padding:7px 14px;border-radius:99px;background:#0D0D0F;color:#FAFAF8;font-size:12px;font-weight:600;opacity:0;transform:translateY(8px)">Command Palette Ready</div>
        <div style="display:flex;gap:14px">
          ${keys.map((k, i) => `
            <div data-interactive="true" class="d-key-${i}" style="width:76px;height:76px;border-radius:16px;background:#D6D5CE;padding-bottom:8px;box-shadow:0 12px 24px -10px rgba(0,0,0,.22);cursor:pointer;user-select:none">
              <div class="d-cap-${i}" style="width:100%;height:100%;border-radius:14px;background:linear-gradient(180deg,#FFFFFF,#F2F1EC);border:1px solid rgba(13,13,15,.12);display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:600;color:#0D0D0F;box-shadow:0 6px 0 #C4C3BC">
                ${k}
              </div>
            </div>`).join('')}
        </div>
      </div>`;
    const caps = keys.map((_, i) => el.querySelector(`.d-cap-${i}`));
    const keyEls = keys.map((_, i) => el.querySelector(`.d-key-${i}`));
    const toast = el.querySelector('.d-toast');
    const pressedAt = [-9999, -9999, -9999];
    let lastManual = -9999;
    keyEls.forEach((kEl, i) => {
      kEl.addEventListener('click', (e) => {
        e.stopPropagation();
        const now = performance.now();
        pressedAt[i] = now;
        lastManual = now;
      });
    });
    return (T) => {
      const now = performance.now();
      const isManual = (now - lastManual) < 3500;
      const t = T % DUR;
      const times = [0.7, 1.05, 1.4];
      let anyHit = false;
      caps.forEach((cap, i) => {
        let down;
        if (isManual) {
          const dt = (now - pressedAt[i]) / 1000;
          down = dt >= 0 && dt < 0.42 ? Math.sin(clamp(dt / 0.42) * Math.PI) : 0;
          if (down > 0.2) anyHit = true;
        } else {
          down = openHoldClose(t, times[i], 0.16, 3.6, 0.22);
        }
        const dy = down * 6;
        cap.style.transform = `translateY(${dy.toFixed(1)}px)`;
        cap.style.boxShadow = `0 ${(6 - dy).toFixed(1)}px 0 #C4C3BC`;
        cap.style.color = down > 0.5 ? '#3B9EFF' : '#0D0D0F';
      });
      const done = isManual ? (anyHit ? 1 : 0) : openHoldClose(t, 1.55, 0.35, 3.6, 0.35);
      toast.style.opacity = done;
      toast.style.transform = `translateY(${lerp(8, 0, done).toFixed(1)}px)`;
    };
  },

  // 8.4 Spring Detent Rotary Encoder
  '8.4'(el) {
    const ticks = Array.from({ length: 24 }, (_, i) => {
      const ang = -135 + (i / 23) * 270;
      return `<div style="position:absolute;left:50%;top:50%;width:2px;height:8px;background:rgba(255,255,255,.26);transform:translate(-50%,-50%) rotate(${ang}deg) translateY(-88px)"></div>`;
    }).join('');
    el.innerHTML = `
      <div style="position:relative;width:240px;height:240px;display:flex;align-items:center;justify-content:center">
        ${ticks}
        <div class="d-knob" style="position:relative;width:136px;height:136px;border-radius:999px;background:radial-gradient(circle at 35% 30%,#343640,#17181E);border:1px solid rgba(255,255,255,.16);box-shadow:0 22px 44px rgba(0,0,0,.65),inset 0 2px 2px rgba(255,255,255,.18)">
          <div style="position:absolute;left:50%;top:16px;width:4px;height:22px;transform:translateX(-50%);border-radius:99px;background:#3B9EFF;box-shadow:0 0 10px rgba(59,158,255,.85)"></div>
        </div>
        <div class="d-db" style="position:absolute;bottom:6px;font-family:var(--font-mono);font-size:13px;font-weight:600;color:#FAFAF8">-12 dB</div>
      </div>`;
    const knob = el.querySelector('.d-knob'), db = el.querySelector('.d-db');
    const steps = [-12, -9, -6, -3, 0, -6];
    return (T) => {
      const t = T % DUR;
      const seg = DUR / steps.length;
      const idx = Math.floor(t / seg) % steps.length;
      const prev = steps[(idx + steps.length - 1) % steps.length];
      const curr = steps[idx];
      const local = clamp((t % seg) / 0.36, 0, 1);
      const val = lerp(prev, curr, easeSpring(local));
      const deg = lerp(-120, 120, (val + 12) / 12);
      knob.style.transform = `rotate(${deg.toFixed(1)}deg)`;
      db.textContent = `${val > -0.2 ? '0' : Math.round(val)} dB`;
    };
  },

  // 8.5 Braun Analog Inertia Gauge
  '8.5'(el) {
    el.innerHTML = `
      <div style="width:360px;height:224px;border-radius:24px;background:#FFFFFF;border:1px solid rgba(13,13,15,.11);box-shadow:0 18px 40px -22px rgba(0,0,0,.16);display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative">
        <svg width="310" height="170" viewBox="0 0 310 170">
          <path d="M 38 148 A 118 118 0 0 1 272 148" fill="none" stroke="rgba(13,13,15,.12)" stroke-width="6" stroke-linecap="round"/>
          <path d="M 220 50 A 118 118 0 0 1 272 148" fill="none" stroke="#EF4444" stroke-width="6" stroke-linecap="round"/>
          <g class="d-needle" transform="translate(155,148) rotate(-68)">
            <line x1="0" y1="8" x2="0" y2="-104" stroke="#0D0D0F" stroke-width="3" stroke-linecap="round"/>
            <circle r="8" fill="#0D0D0F"/>
            <circle r="3" fill="#FAFAF8"/>
          </g>
        </svg>
        <div class="d-read" style="position:absolute;bottom:18px;font-family:var(--font-mono);font-size:13px;font-weight:700;color:#0D0D0F">0.0 VU</div>
      </div>`;
    const needle = el.querySelector('.d-needle'), read = el.querySelector('.d-read');
    return (T) => {
      const t = T % DUR;
      const p = openHoldClose(t, 0.6, 0.85, 3.2, 0.95);
      // Damped spring overshoot ring around target
      const ring = t > 1.2 && t < 3.0 ? Math.sin((t - 1.2) * 18) * Math.exp(-(t - 1.2) * 3.4) * 9 : 0;
      const ang = lerp(-68, 52, p) + ring;
      needle.setAttribute('transform', `translate(155,148) rotate(${ang.toFixed(1)})`);
      const vu = lerp(-20, 3, (ang + 68) / 120);
      read.textContent = `${vu >= 0 ? '+' : ''}${vu.toFixed(1)} VU`;
    };
  },

  // 8.6 Biometric Aperture Lock Morph
  '8.6'(el) {
    el.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;gap:18px">
        <div style="position:relative;width:152px;height:152px;display:flex;align-items:center;justify-content:center">
          <svg width="152" height="152" viewBox="0 0 152 152">
            <circle cx="76" cy="76" r="64" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="3"/>
            <circle class="d-ring" cx="76" cy="76" r="64" fill="none" stroke="#3B9EFF" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="402" stroke-dashoffset="402" transform="rotate(-90 76 76)"/>
            <g class="d-iris" transform="translate(76,76)">
              ${[0, 60, 120, 180, 240, 300].map(a => `<path class="d-bl" data-a="${a}" d="M 0 -10 L 34 -34 L 40 -6 Z" fill="rgba(250,250,248,0.88)" transform="rotate(${a})"/>`).join('')}
            </g>
            <path class="d-chk" d="M 52 78 L 69 95 L 102 60" fill="none" stroke="#10B981" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="90" stroke-dashoffset="90"/>
          </svg>
        </div>
        <div class="d-st" style="font-size:12px;font-weight:600;letter-spacing:.08em;color:#8E8E98">VERIFYING BIOMETRIC</div>
      </div>`;
    const ring = el.querySelector('.d-ring'), iris = el.querySelector('.d-iris'), blades = [...el.querySelectorAll('.d-bl')];
    const chk = el.querySelector('.d-chk'), st = el.querySelector('.d-st');
    return (T) => {
      const t = T % DUR;
      const scan = openHoldClose(t, 0.4, 1.5, 4.3, 0.9);
      const ok = openHoldClose(t, 2.1, 0.55, 4.1, 0.45);
      ring.setAttribute('stroke-dashoffset', (402 * (1 - scan)).toFixed(1));
      ring.setAttribute('stroke', ok > 0.4 ? '#10B981' : '#3B9EFF');
      iris.style.opacity = clamp(1 - ok / 0.35);
      blades.forEach((b) => {
        const a = Number(b.dataset.a);
        const spread = lerp(0, 16, scan);
        b.setAttribute('transform', `rotate(${(a + scan * 42).toFixed(1)}) translate(${spread.toFixed(1)},0)`);
      });
      const chkP = clamp((ok - 0.42) / 0.58);
      chk.setAttribute('stroke-dashoffset', (90 * (1 - chkP)).toFixed(1));
      st.textContent = ok > 0.5 ? 'UNLOCKED · FACE ID' : 'VERIFYING BIOMETRIC';
      st.style.color = ok > 0.5 ? '#10B981' : '#8E8E98';
    };
  },
};
