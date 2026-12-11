import { easeApple, easeSpring, lerp, clamp, smoothstep, openHoldClose, attachStagePointer, MAC_CURSOR_WHITE, MAC_CURSOR_DARK } from './math.js';

const DUR = 6.0;

export const DEMOS_3_4 = {
  // 3.1 Viscoelastic Island Split
  '3.1'(el) {
    const uid = 'goo-' + Math.random().toString(36).slice(2, 7);
    el.innerHTML = `
      <svg style="position:absolute;width:0;height:0"><defs><filter id="${uid}"><feGaussianBlur in="SourceGraphic" stdDeviation="9" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" result="g"/><feComposite in="SourceGraphic" in2="g" operator="atop"/></filter></defs></svg>
      <div style="position:relative;width:420px;height:160px">
        <div style="position:absolute;inset:0;filter:url(#${uid})">
          <div class="d-mb" style="position:absolute;top:52px;height:54px;border-radius:99px;background:#0D0D0F"></div>
          <div class="d-ob" style="position:absolute;top:52px;width:54px;height:54px;border-radius:99px;background:#0D0D0F"></div>
        </div>
        <div class="d-mf" style="position:absolute;top:52px;height:54px;display:flex;align-items:center;justify-content:space-between;padding:0 18px;color:#FAFAF8">
          <span style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600"><span style="width:8px;height:8px;border-radius:99px;background:#34D399"></span>Voice active</span>
          <span style="font-size:12px;color:#8E8E98;font-variant-numeric:tabular-nums">01:24</span>
        </div>
        <div class="d-of" style="position:absolute;top:52px;width:54px;height:54px;display:flex;align-items:center;justify-content:center">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6EC4FF" stroke-width="2.4" stroke-linecap="round"><path d="M12 4v16M7 8v8M17 8v8"/></svg>
        </div>
      </div>`;
    const mb = el.querySelector('.d-mb'), mf = el.querySelector('.d-mf'), ob = el.querySelector('.d-ob'), of = el.querySelector('.d-of');
    return (T) => {
      const t = T % DUR;
      let sep = 0;
      if (t >= 0.7 && t < 1.85) sep = easeSpring((t - 0.7) / 1.15);
      else if (t >= 1.85 && t < 3.65) sep = 1;
      else if (t >= 3.65 && t < 4.75) sep = 1 - easeApple((t - 3.65) / 1.1);
      const mw = lerp(206, 188, sep), mx = lerp(107, 74, sep), ox = lerp(mx + mw - 54, mx + mw + 20, sep);
      mb.style.left = mf.style.left = mx + 'px'; mb.style.width = mf.style.width = mw + 'px';
      ob.style.left = of.style.left = ox + 'px';
      const ia = clamp((sep - 0.35) / 0.5);
      of.style.opacity = ia; of.style.transform = `scale(${lerp(0.65, 1, ia)})`;
    };
  },

  // 3.2 Elastic Velocity Slider (Interactive drag)
  '3.2'(el) {
    el.innerHTML = `
      <div style="position:relative;width:360px;height:140px;display:flex;flex-direction:column;align-items:center;justify-content:center">
        <div class="d-bub" style="position:absolute;top:8px;padding:6px 13px;border-radius:99px;background:#FAFAF8;color:#0D0D0F;font-size:14px;font-weight:600;font-variant-numeric:tabular-nums;transform-origin:center bottom;pointer-events:none">50%</div>
        <div class="d-trk" data-interactive="true" style="position:relative;width:320px;height:36px;margin-top:34px;border-radius:99px;background:rgba(255,255,255,.10);border:1px solid rgba(255,255,255,.08);overflow:hidden;cursor:ew-resize">
          <div class="d-fl" style="position:absolute;left:0;top:0;bottom:0;background:#FAFAF8;border-radius:99px;pointer-events:none"></div>
        </div>
      </div>`;
    const bub = el.querySelector('.d-bub'), trk = el.querySelector('.d-trk'), fl = el.querySelector('.d-fl');
    const ptr = attachStagePointer(el);
    trk.addEventListener('click', (e) => e.stopPropagation());
    let dragVal = 0.5, lastDragVal = 0.5;
    const evalRaw = (time) => {
      const u = ((time % DUR) + DUR) % DUR;
      if (u < 1.55) return lerp(0.35, 1.14, easeApple(u / 1.55));
      if (u < 2.25) return lerp(1.14, 1.0, easeSpring((u - 1.55) / 0.7));
      if (u < 2.85) return 1.0;
      if (u < 4.35) return lerp(1.0, -0.1, easeApple((u - 2.85) / 1.5));
      if (u < 5.05) return lerp(-0.1, 0.0, easeSpring((u - 4.35) / 0.7));
      return lerp(0.0, 0.35, easeApple((u - 5.05) / 0.95));
    };
    return {
      tick(T, mode = 'after') {
        ptr.update();
        let raw, vel;
        if (ptr.active) {
          const target = (ptr.sx - 120) / 320;
          lastDragVal = dragVal;
          dragVal = lerp(dragVal, clamp(target, -0.14, 1.14), 0.35);
          raw = dragVal;
          vel = (dragVal - lastDragVal) / 0.016;
        } else {
          raw = evalRaw(T);
          vel = (raw - evalRaw(T - 0.03)) / 0.03;
          dragVal = raw;
        }
        const pct = clamp(raw);
        if (mode === 'before') {
          trk.style.transform = 'none';
          fl.style.width = Math.max(0.11, pct) * 100 + '%';
          bub.style.left = (20 + pct * 320) + 'px';
          bub.style.transform = 'translateX(-50%)';
          bub.textContent = Math.round(pct * 100) + '%';
          return;
        }
        const oR = Math.max(0, raw - 1), oL = Math.max(0, -raw), ov = oR + oL, sh = (oR - oL) * 110;
        trk.style.transform = `translateX(${sh}px) scaleX(${1 + ov * 0.6}) scaleY(${1 - ov * 0.4})`;
        fl.style.width = Math.max(0.11, pct) * 100 + '%';
        bub.style.left = (20 + pct * 320 + sh) + 'px';
        bub.style.transform = `translateX(-50%) rotate(${clamp(vel * 11, -16, 16)}deg)`;
        bub.textContent = Math.round(pct * 100) + '%';
      },
      destroy() { ptr.destroy(); },
    };
  },

  // 3.3 Magnetic Pull Button (Deep Cobalt × Acid Lime Color-Blocking)
  '3.3'(el) {
    el.innerHTML = `
      <div style="position:relative;width:560px;height:350px;background:radial-gradient(circle at 50% 50%,#18359E 0%,#09133D 58%,#040717 100%);display:flex;align-items:center;justify-content:center">
      <div class="d-rng" style="position:absolute;width:244px;height:244px;border-radius:999px;border:1.5px dashed rgba(212,255,62,.24)"></div>
      <div class="d-btn" style="width:172px;height:58px;border-radius:999px;background:#D4FF3E;color:#09133D;display:flex;align-items:center;justify-content:center;box-shadow:0 22px 48px -10px rgba(212,255,62,.42)">
        <span class="d-in" style="font-size:15px;font-weight:700;letter-spacing:-0.01em">Explore →</span>
      </div>
      ${MAC_CURSOR_WHITE}</div>`;
    const btn = el.querySelector('.d-btn'), inn = el.querySelector('.d-in'), rng = el.querySelector('.d-rng'), cur = el.querySelector('svg');
    const ptr = attachStagePointer(el);
    return {
      tick(T) {
        ptr.update();
        const a = (T / DUR) * Math.PI * 2;
        const cx = ptr.active ? ptr.sx : (280 + Math.cos(a) * 155);
        const cy = ptr.active ? ptr.sy : (175 + Math.sin(a * 2) * 76);
        cur.style.opacity = ptr.active ? 0 : 1;
        cur.style.left = cx + 'px'; cur.style.top = cy + 'px';
        const dx = cx - 280, dy = cy - 175, g = Math.exp(-Math.pow(Math.hypot(dx, dy) / 120, 2));
        btn.style.transform = `translate(${dx * 0.34 * g}px,${dy * 0.34 * g}px) scale(${1 + 0.04 * g})`;
        inn.style.transform = `translate(${dx * 0.16 * g}px,${dy * 0.16 * g}px)`;
        rng.style.borderColor = `rgba(255,255,255,${0.08 + 0.14 * g})`;
      },
      destroy() { ptr.destroy(); },
    };
  },

  // 3.4 Gaussian Magnification Dock (Sunlit Tahoe Peach-Sky × Jewel-Tone App Icons)
  '3.4'(el) {
    const icons = [
      { svg: '<circle cx="12" cy="12" r="7"/>', bg: 'linear-gradient(145deg,#2563EB,#1D4ED8)' },
      { svg: '<rect x="5" y="5" width="14" height="14" rx="3.5"/>', bg: 'linear-gradient(145deg,#FF5A36,#DC2626)' },
      { svg: '<path d="M12 4l8 15H4L12 4z" stroke-linejoin="round"/>', bg: 'linear-gradient(145deg,#10B981,#047857)' },
      { svg: '<path d="M5 12h14M12 5v14" stroke-linecap="round"/>', bg: 'linear-gradient(145deg,#8B5CF6,#6D28D9)' },
      { svg: '<path d="M4 15c3-6 5-6 8 0s5 6 8 0" stroke-linecap="round"/>', bg: 'linear-gradient(145deg,#F59E0B,#D97706)' },
      { svg: '<circle cx="12" cy="12" r="3" fill="currentColor"/><circle cx="12" cy="12" r="8"/>', bg: 'linear-gradient(145deg,#18181B,#09090B)' },
    ];
    el.innerHTML = `
      <div style="position:relative;width:560px;height:350px;background:linear-gradient(135deg in oklch,#FFE0CC 0%,#D8ECFF 54%,#E8DEFF 100%);display:flex;align-items:center;justify-content:center">
      <div style="height:72px;padding:0 16px 11px;border-radius:24px;background:rgba(255,255,255,.52);backdrop-filter:blur(16px);box-shadow:inset 0 1px 0 rgba(255,255,255,.85),0 20px 44px -18px rgba(13,13,15,.22);display:flex;align-items:flex-end;gap:10px;margin-top:34px">
        ${icons.map((ic,i)=>`<div class="d-i${i}" style="width:46px;height:46px;border-radius:13px;background:${ic.bg};box-shadow:0 8px 18px -6px rgba(0,0,0,.32),inset 0 1px 0 rgba(255,255,255,.35);display:flex;align-items:center;justify-content:center;color:#FFFFFF;flex-shrink:0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">${ic.svg}</svg></div>`).join('')}
      </div>${MAC_CURSOR_DARK}</div>`;
    const items = icons.map((_, i) => el.querySelector(`.d-i${i}`)), cur = el.querySelector(':scope > div > svg');
    const ptr = attachStagePointer(el);
    return {
      tick(T) {
        ptr.update();
        const a = (T / DUR) * Math.PI * 2;
        const sx = ptr.active ? ptr.sx : (280 + Math.sin(a) * 168);
        cur.style.opacity = ptr.active ? 0 : 1;
        cur.style.left = sx + 'px'; cur.style.top = (198 + Math.cos(a * 2) * 6) + 'px';
        items.forEach((it, i) => {
          const bx = 280 + (i - 2.5) * 56, g = Math.exp(-Math.pow(Math.abs(sx - bx) / 72, 2));
          const sz = lerp(46, 74, g);
          it.style.width = it.style.height = sz + 'px';
          it.style.borderRadius = lerp(13, 20, g) + 'px';
          it.style.transform = `translateY(${-g * 14}px)`;
        });
      },
      destroy() { ptr.destroy(); },
    };
  },

  // 3.5 Swipe-to-Action Tension Snap
  '3.5'(el) {
    el.innerHTML = `
      <div style="position:relative;width:390px;height:210px">
        <div class="d-w0" style="position:absolute;left:0;right:0;top:0;height:62px;border-radius:15px;overflow:hidden">
          <div class="d-u" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:flex-end;padding-right:18px;background:#8E8E98">
            <span class="d-p" style="color:#FFF;font-size:12px;font-weight:600">✓ Archive</span>
          </div>
          <div class="d-f0" style="position:absolute;inset:0;border-radius:15px;background:#FFF;border:1px solid rgba(13,13,15,.08);padding:0 16px;display:flex;align-items:center;justify-content:space-between"><span style="font-size:13px;font-weight:600;color:#0D0D0F">Design review</span><span style="font-size:11px;color:#8E8E98">2m</span></div>
        </div>
        <div class="d-w1" style="position:absolute;left:0;right:0;top:72px;height:62px;border-radius:15px;background:#FFF;border:1px solid rgba(13,13,15,.08);padding:0 16px;display:flex;align-items:center;justify-content:space-between"><span style="font-size:13px;font-weight:600;color:#0D0D0F">Release v3.0</span><span style="font-size:11px;color:#8E8E98">14m</span></div>
        <div class="d-w2" style="position:absolute;left:0;right:0;top:144px;height:62px;border-radius:15px;background:#FFF;border:1px solid rgba(13,13,15,.08);padding:0 16px;display:flex;align-items:center;justify-content:space-between"><span style="font-size:13px;font-weight:600;color:#0D0D0F">Motion tokens</span><span style="font-size:11px;color:#8E8E98">1h</span></div>
      </div>`;
    const w0 = el.querySelector('.d-w0'), f0 = el.querySelector('.d-f0'), uE = el.querySelector('.d-u'), pE = el.querySelector('.d-p');
    const w1 = el.querySelector('.d-w1'), w2 = el.querySelector('.d-w2');
    return (T) => {
      const t = (T + 0.5) % DUR;
      let sx = 0, snap = 0, col = 0, a0 = 1;
      if (t >= 0.75 && t < 1.9) { const u = (t - 0.75) / 1.15; sx = -lerp(0, 125, easeApple(u)); if (u > 0.56) snap = easeSpring(clamp((u - 0.56) / 0.25)); }
      else if (t >= 1.9 && t < 2.65) { const u = (t - 1.9) / 0.75; sx = -lerp(125, 400, easeApple(u)); snap = 1; col = easeApple(clamp((u - 0.25) / 0.75)); a0 = 1 - smoothstep(0.15, 0.75, u); }
      else if (t >= 2.65 && t < 4.55) { sx = -400; snap = 1; col = 1; a0 = 0; }
      else if (t >= 4.55 && t < 5.45) { const u = easeApple((t - 4.55) / 0.9); col = 1 - u; a0 = smoothstep(0.2, 0.85, u); }
      f0.style.transform = `translateX(${sx}px)`; w0.style.height = lerp(62, 0, col) + 'px'; w0.style.opacity = a0;
      uE.style.background = snap > 0.15 ? '#10B981' : '#8E8E98';
      pE.style.transform = `scale(${0.88 + snap * 0.18})`; pE.style.opacity = clamp(-sx / 55);
      w1.style.transform = w2.style.transform = `translateY(${-col * 72}px)`;
    };
  },

  // 3.6 Specular 3D Tilt Metal Card (Interactive tilt)
  '3.6'(el) {
    el.innerHTML = `
      <div style="perspective:820px">
        <div class="d-c" style="position:relative;width:320px;height:198px;border-radius:20px;background:linear-gradient(135deg,#1E2028,#111217 48%,#0B0C10);border:1px solid rgba(255,255,255,.14);box-shadow:inset 0 1px 0 rgba(255,255,255,.24),0 28px 56px -14px rgba(0,0,0,.9);padding:22px;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden">
          <div class="d-sh" style="position:absolute;inset:-60%;background:radial-gradient(circle,rgba(255,255,255,.22) 0%,rgba(110,196,255,.08) 28%,transparent 58%)"></div>
          <div class="d-st" style="position:absolute;inset:-40%;background:linear-gradient(115deg,transparent 36%,rgba(255,255,255,.14) 49%,transparent 65%)"></div>
          <div style="position:relative;display:flex;justify-content:space-between"><div style="width:34px;height:24px;border-radius:6px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18)"></div><span style="font-size:11px;letter-spacing:.12em;color:rgba(255,255,255,.5)">TITANIUM</span></div>
          <div style="position:relative;display:flex;justify-content:space-between;align-items:flex-end"><div><div style="font-size:18px;font-weight:600;color:#FAFAF8">Continuity 03</div><div style="font-size:11px;color:rgba(255,255,255,.45);margin-top:2px">•••• 2026</div></div><span style="width:8px;height:8px;border-radius:99px;background:#6EC4FF"></span></div>
        </div>
      </div>`;
    const card = el.querySelector('.d-c'), sh = el.querySelector('.d-sh'), st = el.querySelector('.d-st');
    const ptr = attachStagePointer(el);
    return {
      tick(T, mode = 'after') {
        ptr.update();
        const a = (T / DUR) * Math.PI * 2;
        const nx = ptr.active ? ptr.nx : Math.cos(a);
        const ny = ptr.active ? ptr.ny : Math.sin(a * 2);
        if (mode === 'before') {
          card.style.transform = 'none';
          sh.style.opacity = 0; st.style.opacity = 0;
          return;
        }
        sh.style.opacity = 1; st.style.opacity = 1;
        card.style.transform = `rotateX(${-ny * 11.5}deg) rotateY(${nx * 14.5}deg)`;
        sh.style.transform = `translate(${nx * 85}px,${ny * 60}px)`;
        st.style.transform = `translateX(${nx * 110}px)`;
      },
      destroy() { ptr.destroy(); },
    };
  },

  // 4.1 Vernier Optical Ruler
  '4.1'(el) {
    el.innerHTML = `
      <div style="width:440px;display:flex;flex-direction:column;align-items:center;gap:20px">
        <div style="font-variant-numeric:tabular-nums"><span class="d-v" style="font-size:48px;font-weight:600;letter-spacing:-.03em">50</span><span style="font-size:18px;color:#8E8E98;margin-left:4px">mm</span></div>
        <div class="d-r" style="position:relative;width:440px;height:72px;overflow:hidden;-webkit-mask-image:linear-gradient(to right,transparent,black 18%,black 82%,transparent);mask-image:linear-gradient(to right,transparent,black 18%,black 82%,transparent)">
          <div style="position:absolute;left:50%;top:2px;bottom:14px;width:2px;margin-left:-1px;background:#3B9EFF;z-index:5"></div>
        </div>
      </div>`;
    const rEl = el.querySelector('.d-r'), vEl = el.querySelector('.d-v'), ticks = [];
    for (let mm = 10; mm <= 100; mm++) {
      const tk = document.createElement('div');
      tk.style.cssText = 'position:absolute;bottom:14px;width:1.8px;background:#0D0D0F;border-radius:99px';
      rEl.appendChild(tk);
      ticks.push({ mm, maj: mm % 5 === 0, tk });
    }
    return (T) => {
      const t = T % DUR;
      let mm = 24;
      if (t < 1.8) mm = lerp(24, 50, easeApple(t / 1.8));
      else if (t < 2.2) mm = 50;
      else if (t < 4.0) mm = lerp(50, 85, easeApple((t - 2.2) / 1.8));
      else if (t < 4.4) mm = 85;
      else mm = lerp(85, 24, easeApple((t - 4.4) / 1.6));
      vEl.textContent = String(Math.round(mm));
      for (const it of ticks) {
        const dx = (it.mm - mm) * 9.5, g = Math.exp(-Math.pow(dx / 46, 2));
        it.tk.style.left = (220 + dx) + 'px';
        it.tk.style.height = ((it.maj ? 26 : 14) + g * (it.maj ? 16 : 10)) + 'px';
        it.tk.style.opacity = it.maj ? (0.35 + g * 0.65) : (0.16 + g * 0.48);
      }
    };
  },

  // 4.2 Split-Flap Mechanical Display
  '4.2'(el) {
    el.innerHTML = `<div style="display:flex;gap:10px">${[0,1,2,3].map(i=>`
      <div class="d-fl${i}" style="position:relative;width:82px;height:110px;border-radius:12px;background:#14151B;perspective:500px;box-shadow:0 16px 36px -10px rgba(0,0,0,.85)">
        <div class="st" style="position:absolute;inset:0 0 55px 0;overflow:hidden;border-radius:12px 12px 0 0;background:#1D1F27;border:1px solid rgba(255,255,255,.09);border-bottom:none;display:flex;justify-content:center;font-size:62px;font-weight:600;color:#FAFAF8"><span style="line-height:110px">C</span></div>
        <div class="sb" style="position:absolute;inset:55px 0 0 0;overflow:hidden;border-radius:0 0 12px 12px;background:#14161D;border:1px solid rgba(255,255,255,.07);border-top:none;display:flex;justify-content:center;align-items:flex-end;font-size:62px;font-weight:600;color:#FAFAF8"><span style="line-height:110px">C</span></div>
        <div class="ft" style="position:absolute;inset:0 0 55px 0;overflow:hidden;border-radius:12px 12px 0 0;background:#1D1F27;border:1px solid rgba(255,255,255,.09);border-bottom:none;display:flex;justify-content:center;font-size:62px;font-weight:600;color:#FAFAF8;transform-origin:center bottom;backface-visibility:hidden;z-index:4"><span style="line-height:110px">C</span></div>
        <div class="fb" style="position:absolute;inset:55px 0 0 0;overflow:hidden;border-radius:0 0 12px 12px;background:#14161D;border:1px solid rgba(255,255,255,.07);border-top:none;display:flex;justify-content:center;align-items:flex-end;font-size:62px;font-weight:600;color:#FAFAF8;transform-origin:center top;backface-visibility:hidden;z-index:5"><span style="line-height:110px">C</span></div>
        <div style="position:absolute;left:0;right:0;top:54px;height:2px;background:#060608;z-index:8"></div>
      </div>`).join('')}</div>`;
    const cells = [0,1,2,3].map(i => {
      const c = el.querySelector(`.d-fl${i}`);
      return { st: c.querySelector('.st span'), sb: c.querySelector('.sb span'), ftW: c.querySelector('.ft'), ft: c.querySelector('.ft span'), fbW: c.querySelector('.fb'), fb: c.querySelector('.fb span') };
    });
    const words = ['CALM','PURE','LIVE'];
    return (T) => {
      const t = (T + 0.3) % DUR, seg = Math.floor(t / 2.0) % 3, lt = t - seg * 2.0;
      const wA = words[seg], wB = words[(seg + 1) % 3];
      cells.forEach((c, i) => {
        const u = clamp((lt - (0.9 + i * 0.085)) / 0.44);
        if (u <= 0) { c.st.textContent = c.sb.textContent = wA[i]; c.ftW.style.opacity = c.fbW.style.opacity = 0; }
        else if (u >= 1) { c.st.textContent = c.sb.textContent = wB[i]; c.ftW.style.opacity = c.fbW.style.opacity = 0; }
        else if (u < 0.5) { c.st.textContent = wB[i]; c.sb.textContent = c.ft.textContent = wA[i]; c.ftW.style.opacity = 1; c.ftW.style.transform = `rotateX(${-easeApple(u * 2) * 90}deg)`; c.fbW.style.opacity = 0; }
        else { c.st.textContent = c.fb.textContent = wB[i]; c.sb.textContent = wA[i]; c.ftW.style.opacity = 0; c.fbW.style.opacity = 1; c.fbW.style.transform = `rotateX(${(1 - easeApple((u - 0.5) * 2)) * 90}deg)`; }
      });
    };
  },

  // 4.3 3D Card Deck Shuffle
  '4.3'(el) {
    el.innerHTML = `
      <div style="position:relative;width:360px;height:220px">
        ${[
          {bg:'#FAFAF8',fg:'#0D0D0F',tag:'01 / FORM',t:'Spatial clarity',dot:'#0D0D0F'},
          {bg:'#ECECE8',fg:'#0D0D0F',tag:'02 / MOTION',t:'Spring momentum',dot:'#3B9EFF'},
          {bg:'#181920',fg:'#FAFAF8',tag:'03 / CRAFT',t:'Tactile weight',dot:'#34D399'}
        ].map((c,i)=>`
          <div class="d-c${i}" style="position:absolute;left:50px;top:32px;width:260px;height:166px;border-radius:20px;background:${c.bg};color:${c.fg};padding:20px;display:flex;flex-direction:column;justify-content:space-between;box-shadow:0 22px 48px -12px rgba(0,0,0,.85);border:1px solid rgba(255,255,255,.14)">
            <div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:11px;font-weight:600;opacity:.55">${c.tag}</span><span style="width:8px;height:8px;border-radius:99px;background:${c.dot}"></span></div>
            <div style="font-size:20px;font-weight:600;letter-spacing:-.02em">${c.t}</div>
          </div>`).join('')}
      </div>`;
    const cards = [0,1,2].map(i => el.querySelector(`.d-c${i}`));
    const slots = [{y:0,s:1,r:0,op:1},{y:-14,s:0.93,r:-2.2,op:0.88},{y:-26,s:0.86,r:2.6,op:0.62}];
    return (T) => {
      const t = T % DUR, cyc = Math.floor(t / 2.0) % 3, lt = t - cyc * 2.0, mU = clamp((lt - 0.55) / 1.1);
      cards.forEach((c, id) => {
        const rk = (id - cyc + 3) % 3;
        if (rk === 0) {
          if (mU < 0.5) { const p = easeApple(mU * 2); c.style.zIndex = 30; c.style.opacity = 1; c.style.transform = `translate(${p * 165}px,${-p * 12}px) rotate(${p * 10}deg) scale(${lerp(1, 0.96, p)})`; }
          else { const p = easeApple((mU - 0.5) * 2); c.style.zIndex = 5; c.style.opacity = lerp(1, 0.62, p); c.style.transform = `translate(${lerp(165, 0, p)}px,${lerp(-12, -26, p)}px) rotate(${lerp(10, 2.6, p)}deg) scale(${lerp(0.96, 0.86, p)})`; }
        } else {
          const p = easeApple(clamp((mU - 0.12) / 0.88)), f = slots[rk], to = slots[rk - 1];
          c.style.zIndex = rk === 1 ? 22 : 14; c.style.opacity = lerp(f.op, to.op, p);
          c.style.transform = `translate(0,${lerp(f.y, to.y, p)}px) rotate(${lerp(f.r, to.r, p)}deg) scale(${lerp(f.s, to.s, p)})`;
        }
      });
    };
  },

  // 4.4 Floating Selection Toolbar
  '4.4'(el) {
    el.innerHTML = `
      <div style="position:relative;width:460px;height:180px;display:flex;align-items:center;justify-content:center">
        <div class="d-bar" style="position:absolute;top:16px;left:220px;height:40px;padding:0 8px;border-radius:99px;background:#0D0D0F;color:#FAFAF8;display:flex;align-items:center;gap:10px;font-size:12px;font-weight:600;box-shadow:0 16px 36px -8px rgba(13,13,15,.35);transform-origin:center bottom">
          <span style="padding-left:6px">B</span><span style="font-style:italic">I</span><span>Link</span><span style="color:#6EC4FF;padding-right:6px">● Ask</span>
        </div>
        <div style="font-size:24px;font-weight:500;line-height:1.48;color:#0D0D0F;text-align:center">
          Craft lives in the <span style="position:relative;display:inline-block;padding:0 4px"><span class="d-hl" style="position:absolute;left:0;top:3px;bottom:2px;border-radius:6px;background:rgba(59,158,255,.22)"></span><span style="position:relative">quiet details</span></span><br/>between frames.
        </div>
      </div>`;
    const hl = el.querySelector('.d-hl'), bar = el.querySelector('.d-bar');
    return (T) => {
      const t = (T + 0.4) % DUR;
      let sp = 0, bp = 0;
      if (t >= 0.5 && t < 1.5) sp = easeApple((t - 0.5) / 1.0);
      else if (t >= 1.5 && t < 4.4) { sp = 1; bp = easeSpring(clamp((t - 1.5) / 0.45)); }
      else if (t >= 4.4 && t < 5.2) { const d = easeApple((t - 4.4) / 0.8); bp = 1 - d; sp = 1 - smoothstep(4.6, 5.15, t); }
      hl.style.width = sp * 100 + '%';
      bar.style.opacity = clamp(bp);
      bar.style.transform = `translateY(${lerp(8, 0, bp)}px) scale(${lerp(0.88, 1, bp)})`;
    };
  },

  // 4.5 Precision Rotary Dial
  '4.5'(el) {
    const svgNS = 'http://www.w3.org/2000/svg';
    el.innerHTML = `
      <div style="position:relative;width:236px;height:236px;display:flex;align-items:center;justify-content:center">
        <svg class="d-svg" width="236" height="236" viewBox="0 0 236 236" style="position:absolute;inset:0"></svg>
        <div style="position:relative;width:142px;height:142px;border-radius:999px;background:#FFF;border:1px solid rgba(13,13,15,.08);box-shadow:0 18px 36px -12px rgba(13,13,15,.16);display:flex;flex-direction:column;align-items:center;justify-content:center">
          <div class="d-r" style="position:absolute;inset:0"><div style="position:absolute;top:11px;left:50%;width:6px;height:6px;margin-left:-3px;border-radius:99px;background:#3B9EFF"></div></div>
          <div class="d-dg" style="font-size:34px;font-weight:600;letter-spacing:-.03em;font-variant-numeric:tabular-nums">22.0°</div>
          <div style="font-size:10px;font-weight:600;color:#8E8E98;letter-spacing:.08em">TARGET</div>
        </div>
      </div>`;
    const svg = el.querySelector('.d-svg'), ring = el.querySelector('.d-r'), dg = el.querySelector('.d-dg'), lines = [];
    for (let i = 0; i < 60; i++) {
      const a = (-135 + (i / 59) * 270 - 90) * Math.PI / 180, maj = i % 5 === 0, r1 = maj ? 96 : 103, r2 = 113;
      const ln = document.createElementNS(svgNS, 'line');
      ln.setAttribute('x1', 118 + Math.cos(a) * r1); ln.setAttribute('y1', 118 + Math.sin(a) * r1);
      ln.setAttribute('x2', 118 + Math.cos(a) * r2); ln.setAttribute('y2', 118 + Math.sin(a) * r2);
      ln.setAttribute('stroke-width', maj ? '2.2' : '1.4'); ln.setAttribute('stroke-linecap', 'round');
      svg.appendChild(ln); lines.push({ i, ln, maj });
    }
    return (T) => {
      const u = (1 - Math.cos((T / DUR) * Math.PI * 2)) * 0.5, norm = lerp(0.18, 0.86, easeApple(u));
      dg.textContent = lerp(18, 26, norm).toFixed(1) + '°';
      ring.style.transform = `rotate(${lerp(-135, 135, norm)}deg)`;
      const act = norm * 59;
      lines.forEach(it => {
        const hb = Math.exp(-Math.pow((it.i - act) / 3.5, 2));
        it.ln.setAttribute('stroke', (it.i <= act && hb > 0.35) ? '#3B9EFF' : '#0D0D0F');
        it.ln.setAttribute('opacity', it.i <= act ? (0.55 + hb * 0.45) : (it.maj ? 0.2 : 0.1));
      });
    };
  },

  // 4.6 Variable Weight Typography Wave
  '4.6'(el) {
    el.innerHTML = `<div style="display:flex;gap:3px;font-size:66px;letter-spacing:.02em;color:#FAFAF8">${'PRECISION'.split('').map((c,i)=>`<span class="d-c${i}" style="display:inline-block;transform-origin:center bottom">${c}</span>`).join('')}</div>`;
    const cs = [0,1,2,3,4,5,6,7,8].map(i => el.querySelector(`.d-c${i}`));
    return (T) => {
      const pos = 4 + Math.sin((T / DUR) * Math.PI * 2) * 5.2;
      cs.forEach((sp, i) => {
        const g = Math.exp(-Math.pow((i - pos) / 1.85, 2)), w = Math.round(lerp(220, 860, g));
        sp.style.fontWeight = w; sp.style.fontVariationSettings = `'wght' ${w}`;
        sp.style.opacity = lerp(0.32, 1, g);
        sp.style.transform = `scale(${lerp(0.95, 1.06, g)}, ${lerp(0.96, 1.07, g)})`;
      });
    };
  },
};
