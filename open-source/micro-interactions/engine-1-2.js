import { easeApple, easeSpring, lerp, clamp, smoothstep, openHoldClose, MAC_CURSOR_WHITE } from './math.js';

const DUR = 6.0;

export const DEMOS_1_2 = {
  // 1.1 Shared-Element Navigation (Klein Blue × Warm Cream × Vermilion Color-Blocking)
  '1.1'(el) {
    el.innerHTML = `
      <div style="width:560px;height:350px;background:radial-gradient(circle at 22% 18%,#1E50E8 0%,#002FA7 52%,#071542 100%);display:flex;align-items:center;justify-content:center">
      <div style="position:relative;width:430px;height:270px;border-radius:22px;background:#FBF9F4;box-shadow:0 0 0 1px rgba(255,255,255,.18),0 28px 60px -18px rgba(0,12,48,.58);overflow:hidden">
        <div class="d-list" style="position:absolute;inset:0;padding:18px;display:flex;flex-direction:column;gap:10px">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:2px">
            <span style="font-size:17px;font-weight:700;color:#0D0D0F;letter-spacing:-0.02em">Monograph</span>
            <span style="font-size:10px;font-family:var(--font-mono);padding:3px 8px;border-radius:99px;background:#002FA7;color:#FBF9F4;font-weight:600">ISSUE 09</span>
          </div>
          <div style="height:60px;border-radius:14px;background:#F2EDE2"></div>
          <div style="height:60px;border-radius:14px;background:#F2EDE2;padding:10px 12px;display:flex;align-items:center;gap:12px">
            <div style="width:40px;height:40px;border-radius:10px;background:linear-gradient(135deg in oklch,#FFB800,#EA4325)"></div>
            <div><div style="font-size:13px;font-weight:600;color:#0D0D0F">Motion cadence</div><div style="font-size:11px;color:#6E6A60">3 min read</div></div>
          </div>
        </div>
        <div class="d-sheet" style="position:absolute;inset:0;background:#FBF9F4;opacity:0"></div>
        <div class="d-back" style="position:absolute;left:18px;top:15px;font-size:12px;font-weight:600;color:#002FA7;opacity:0">‹ Monograph</div>
        <div class="d-thumb" style="position:absolute;background:linear-gradient(135deg in oklch,#FF4D29,#002FA7);z-index:5"></div>
        <div class="d-title" style="position:absolute;font-weight:700;color:#0D0D0F;white-space:nowrap;transform-origin:left top;z-index:6">Spatial continuity</div>
        <div class="d-body" style="position:absolute;left:22px;right:22px;top:194px;font-size:12px;line-height:1.6;color:#57534E;z-index:6">Title and media morph directly into header and hero without vanishing or rebuilding.</div>
      </div></div>`;
    const list = el.querySelector('.d-list'), sheet = el.querySelector('.d-sheet'), back = el.querySelector('.d-back');
    const thumb = el.querySelector('.d-thumb'), title = el.querySelector('.d-title'), body = el.querySelector('.d-body');
    return (T) => {
      const p = openHoldClose(T % DUR, 0.55, 0.85, 3.45, 0.85);
      list.style.opacity = clamp(1 - p * 2.2);
      sheet.style.opacity = clamp(p * 1.8);
      back.style.opacity = clamp((p - 0.35) / 0.45);
      thumb.style.left = lerp(30, 0, p) + 'px';
      thumb.style.top = lerp(57, 42, p) + 'px';
      thumb.style.width = lerp(40, 430, p) + 'px';
      thumb.style.height = lerp(40, 108, p) + 'px';
      thumb.style.borderRadius = lerp(10, 0, p) + 'px';
      title.style.left = lerp(82, 22, p) + 'px';
      title.style.top = lerp(68, 162, p) + 'px';
      title.style.fontSize = '13px';
      title.style.transform = `scale(${lerp(1, 1.42, p)})`;
      const bp = clamp((p - 0.48) / 0.42);
      body.style.opacity = bp;
      body.style.transform = `translateY(${lerp(8, 0, bp)}px)`;
    };
  },

  // 1.2 Card Expand & Pull Dismiss
  '1.2'(el) {
    el.innerHTML = `
      <div style="position:relative;width:440px;height:270px;border-radius:20px;background:#111218;border:1px solid rgba(255,255,255,.09);overflow:hidden">
        <div style="position:absolute;right:18px;top:18px;width:194px;height:234px;border-radius:16px;background:#181922;border:1px solid rgba(255,255,255,.07);overflow:hidden">
          <div style="height:126px;background:linear-gradient(135deg,#1D283A,#3B9EFF)"></div>
          <div style="padding:14px"><div style="font-size:14px;font-weight:600;color:#FAFAF8">Concentric grid</div><div style="font-size:11px;color:#8E8E98;margin-top:4px">Zero reflow</div></div>
        </div>
        <div class="d-veil" style="position:absolute;inset:0;background:rgba(0,0,0,.55);opacity:0;z-index:4"></div>
        <div class="d-card" style="position:absolute;background:#1A1C25;border:1px solid rgba(255,255,255,.12);overflow:hidden;z-index:8;transform-origin:center top">
          <div class="d-art" style="width:100%;background:linear-gradient(135deg,#27314A,#6EC4FF)"></div>
          <div style="padding:14px 18px">
            <div class="d-t" style="font-size:14px;font-weight:600;color:#FAFAF8;transform-origin:left top;white-space:nowrap">Card continuity</div>
            <div class="d-b" style="font-size:12px;color:#94A3B8;margin-top:8px;line-height:1.5">Stays fully opaque during motion. Pulling down shrinks smoothly to 0.82.</div>
          </div>
        </div>
      </div>`;
    const card = el.querySelector('.d-card'), art = el.querySelector('.d-art'), veil = el.querySelector('.d-veil');
    const ttl = el.querySelector('.d-t'), body = el.querySelector('.d-b');
    return (T) => {
      const t = T % DUR;
      const p = openHoldClose(t, 0.5, 0.85, 3.55, 0.85);
      let dy = 0, sc = 1;
      if (t >= 3.05 && t < 3.55) { const dp = easeApple((t - 3.05) / 0.5); dy = dp * 18; sc = lerp(1, 0.88, dp); }
      else if (t >= 3.55 && t < 4.0) { const rp = easeApple((t - 3.55) / 0.45); dy = lerp(18, 0, rp); sc = lerp(0.88, 1, rp); }
      card.style.left = lerp(18, 12, p) + 'px';
      card.style.top = lerp(18, 12, p) + dy + 'px';
      card.style.width = lerp(194, 416, p) + 'px';
      card.style.height = lerp(234, 246, p) + 'px';
      card.style.borderRadius = lerp(16, 18, p) + 'px';
      card.style.transform = `scale(${sc})`;
      art.style.height = lerp(126, 122, p) + 'px';
      veil.style.opacity = p * 0.85;
      ttl.style.transform = `scale(${lerp(1, 1.32, p)})`;
      body.style.opacity = clamp((p - 0.48) / 0.42);
    };
  },

  // 1.3 Mini Bar Depth Expand
  '1.3'(el) {
    el.innerHTML = `
      <div style="position:relative;width:410px;height:270px;border-radius:22px;background:#000;border:1px solid rgba(255,255,255,.12);overflow:hidden">
        <div class="d-feed" style="position:absolute;inset:0;background:#12131A;padding:16px;display:flex;flex-direction:column;gap:8px;transform-origin:center center">
          <div style="font-size:15px;font-weight:600;color:#FAFAF8">Listen Now</div>
          <div style="height:44px;border-radius:12px;background:rgba(255,255,255,.05)"></div>
          <div style="height:44px;border-radius:12px;background:rgba(255,255,255,.05)"></div>
          <div class="d-dim" style="position:absolute;inset:0;background:#000;opacity:0"></div>
        </div>
        <div class="d-sheet" style="position:absolute;background:#1B1D27;border:1px solid rgba(255,255,255,.12);overflow:hidden;z-index:8">
          <div class="d-cov" style="position:absolute;background:linear-gradient(135deg,#6EC4FF,#1C7DFF);display:flex;align-items:center;justify-content:center;color:#FFF;font-weight:700">♪</div>
          <div class="d-ttl" style="position:absolute;color:#FAFAF8;font-weight:600;white-space:nowrap">Midnight Continuity</div>
          <div class="d-ply" style="position:absolute;border-radius:999px;background:#FAFAF8;color:#0A0A0D;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800">▶</div>
          <div class="d-prog" style="position:absolute;left:32px;right:32px;bottom:64px;height:4px;border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden"><div style="width:45%;height:100%;background:#6EC4FF"></div></div>
        </div>
      </div>`;
    const feed = el.querySelector('.d-feed'), dim = el.querySelector('.d-dim'), sheet = el.querySelector('.d-sheet');
    const cov = el.querySelector('.d-cov'), ttl = el.querySelector('.d-ttl'), ply = el.querySelector('.d-ply'), prog = el.querySelector('.d-prog');
    return (T) => {
      const p = openHoldClose((T + 0.5) % DUR, 0.5, 0.85, 3.45, 0.9);
      feed.style.transform = `scale(${lerp(1, 0.94, p)})`;
      dim.style.opacity = p * 0.34;
      sheet.style.left = lerp(12, 0, p) + 'px';
      sheet.style.top = lerp(204, 0, p) + 'px';
      sheet.style.width = lerp(386, 410, p) + 'px';
      sheet.style.height = lerp(54, 270, p) + 'px';
      sheet.style.borderRadius = lerp(16, 20, p) + 'px';
      const cs = lerp(38, 102, p);
      cov.style.left = lerp(8, (410 - 102) / 2, p) + 'px';
      cov.style.top = lerp(8, 28, p) + 'px';
      cov.style.width = cov.style.height = cs + 'px';
      cov.style.borderRadius = lerp(10, 20, p) + 'px';
      cov.style.fontSize = lerp(15, 36, p) + 'px';
      ttl.style.left = lerp(56, 134, p) + 'px';
      ttl.style.top = lerp(18, 146, p) + 'px';
      ttl.style.fontSize = lerp(13, 16, p) + 'px';
      const ps = lerp(32, 42, p);
      ply.style.left = lerp(342, (410 - 42) / 2, p) + 'px';
      ply.style.top = lerp(11, 212, p) + 'px';
      ply.style.width = ply.style.height = ps + 'px';
      prog.style.opacity = clamp((p - 0.5) / 0.35);
    };
  },

  // 1.4 Search Bar Dock & FLIP Filter (Deep Forest Emerald × Acid Lime Color-Blocking)
  '1.4'(el) {
    el.innerHTML = `
      <div style="width:560px;height:350px;background:radial-gradient(circle at 78% 20%,#114A3B 0%,#08251E 56%,#041310 100%);display:flex;align-items:center;justify-content:center">
      <div style="position:relative;width:430px;height:270px;border-radius:22px;background:rgba(12,34,28,0.88);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 26px 56px -18px rgba(0,0,0,.65);padding:18px;overflow:hidden">
        <div class="d-hdr" style="font-size:18px;font-weight:700;color:#F4FBF8;letter-spacing:-0.02em">Command Index</div>
        <div class="d-sbar" style="position:absolute;left:18px;right:18px;height:38px;border-radius:12px;background:rgba(255,255,255,.08);border:1px solid rgba(200,255,61,.24);padding:0 12px;display:flex;align-items:center;justify-content:space-between;font-size:13px">
          <span class="d-q" style="color:#F4FBF8;font-weight:500"></span>
          <span class="d-can" style="color:#C8FF3D;font-weight:600;font-size:12px">Cancel</span>
        </div>
        <div class="d-r0" style="position:absolute;left:18px;right:18px;height:44px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);padding:0 14px;display:flex;align-items:center;font-size:13px;font-weight:500;color:#D6EAE3">Typography scale</div>
        <div class="d-r1" style="position:absolute;left:18px;right:18px;height:44px;border-radius:12px;background:rgba(200,255,61,.11);border:1px solid rgba(200,255,61,.28);padding:0 14px;display:flex;align-items:center;justify-content:space-between;font-size:13px;font-weight:600;color:#F6FFF0"><span>Motion continuity</span><span style="font-size:10px;font-family:var(--font-mono);color:#C8FF3D">MATCH</span></div>
        <div class="d-r2" style="position:absolute;left:18px;right:18px;height:44px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);padding:0 14px;display:flex;align-items:center;font-size:13px;font-weight:500;color:#D6EAE3">Optical glass</div>
      </div></div>`;
    const hdr = el.querySelector('.d-hdr'), sbar = el.querySelector('.d-sbar'), q = el.querySelector('.d-q'), can = el.querySelector('.d-can');
    const r0 = el.querySelector('.d-r0'), r1 = el.querySelector('.d-r1'), r2 = el.querySelector('.d-r2');
    return (T) => {
      const p = openHoldClose(T % DUR, 0.5, 0.75, 3.6, 0.8);
      const filt = openHoldClose(T % DUR, 1.35, 0.6, 3.3, 0.6);
      hdr.style.opacity = clamp(1 - p / 0.35);
      sbar.style.top = lerp(52, 18, p) + 'px';
      can.style.opacity = clamp((p - 0.3) / 0.5);
      const word = 'Motion';
      q.textContent = p > 0.3 ? word.slice(0, Math.round(filt * word.length)) : 'Search...';
      q.style.color = filt > 0.05 ? '#FFFFFF' : 'rgba(214,234,227,0.55)';
      r0.style.top = lerp(104, 72, p) + 'px'; r0.style.opacity = clamp(1 - filt * 1.4);
      r1.style.top = lerp(lerp(156, 124, p), 72, filt) + 'px'; r1.style.borderColor = filt > 0.5 ? '#C8FF3D' : 'rgba(200,255,61,.24)';
      r2.style.top = lerp(208, 176, p) + 'px'; r2.style.opacity = clamp(1 - filt * 1.4);
    };
  },

  // 1.5 Zero-Redraw Chart Expand
  '1.5'(el) {
    el.innerHTML = `
      <div style="position:relative;width:460px;height:270px">
        <div class="d-box" style="position:absolute;background:#14151B;border:1px solid rgba(255,255,255,.10);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 20px 44px rgba(0,0,0,.7);overflow:hidden">
          <div class="d-lbl" style="position:absolute;color:#8E8E98;font-size:12px;font-weight:500">Frame stability</div>
          <div class="d-num" style="position:absolute;color:#FAFAF8;font-weight:700;font-variant-numeric:tabular-nums;transform-origin:left top">98.4%</div>
          ${[0,1,2,3,4].map(i => `<div class="d-b${i}" style="position:absolute;border-radius:7px 7px 3px 3px;background:${i===4?'#3B9EFF':'rgba(255,255,255,0.85)'}"></div>`).join('')}
          <div class="d-ax" style="position:absolute;left:24px;right:24px;bottom:14px;display:flex;justify-content:space-between;font-size:11px;color:#6E6E78"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span></div>
        </div>
      </div>`;
    const box = el.querySelector('.d-box'), lbl = el.querySelector('.d-lbl'), num = el.querySelector('.d-num'), ax = el.querySelector('.d-ax');
    const bars = [0,1,2,3,4].map(i => el.querySelector(`.d-b${i}`));
    const ratios = [0.46, 0.70, 0.56, 0.86, 0.98];
    return (T) => {
      const p = openHoldClose((T + 0.8) % DUR, 0.5, 0.85, 3.4, 0.85);
      box.style.left = lerp(110, 0, p) + 'px';
      box.style.top = lerp(48, 0, p) + 'px';
      box.style.width = lerp(240, 460, p) + 'px';
      box.style.height = lerp(172, 270, p) + 'px';
      box.style.borderRadius = lerp(18, 22, p) + 'px';
      lbl.style.left = lerp(18, 24, p) + 'px'; lbl.style.top = lerp(16, 20, p) + 'px';
      num.style.left = lerp(18, 24, p) + 'px'; num.style.top = lerp(34, 40, p) + 'px';
      num.style.fontSize = '24px'; num.style.transform = `scale(${lerp(1, 1.35, p)})`;
      bars.forEach((b, i) => {
        b.style.left = lerp(18 + i * 42, 28 + i * 84, p) + 'px';
        b.style.width = lerp(32, 66, p) + 'px';
        b.style.height = lerp(ratios[i] * 66, ratios[i] * 142, p) + 'px';
        b.style.bottom = lerp(18, 36, p) + 'px';
      });
      ax.style.opacity = clamp((p - 0.5) / 0.35);
    };
  },

  // 1.6 Corner Popover & 25ms Stagger
  '1.6'(el) {
    el.innerHTML = `
      <div style="position:relative;width:400px;height:270px">
        <div class="d-btn" style="position:absolute;right:24px;top:20px;padding:9px 16px;border-radius:999px;background:#0D0D0F;color:#FAFAF8;font-size:13px;font-weight:600">Actions ▾</div>
        <div class="d-pop" style="position:absolute;right:24px;top:66px;width:220px;padding:8px;border-radius:18px;background:#FFF;border:1px solid rgba(13,13,15,.09);box-shadow:0 22px 48px -14px rgba(13,13,15,.22);transform-origin:top right">
          <div class="d-hi" style="position:absolute;left:8px;right:8px;height:38px;border-radius:11px;background:rgba(13,13,15,.06)"></div>
          ${['New study','Duplicate','Slow-mo 0.3×','Copy prompt'].map((t,i)=>`<div class="d-mi${i}" style="position:relative;z-index:2;height:38px;padding:0 12px;display:flex;align-items:center;font-size:13px;font-weight:500;color:#0D0D0F">${t}</div>`).join('')}
        </div>
      </div>`;
    const pop = el.querySelector('.d-pop'), hi = el.querySelector('.d-hi'), btn = el.querySelector('.d-btn');
    const items = [0,1,2,3].map(i => el.querySelector(`.d-mi${i}`));
    return (T) => {
      const t = T % DUR;
      const p = openHoldClose(t, 0.5, 0.55, 4.1, 0.55);
      btn.style.transform = (t > 0.38 && t < 0.58) ? 'scale(0.95)' : 'scale(1)';
      pop.style.opacity = clamp(p * 1.4);
      pop.style.transform = `scale(${lerp(0.84, 1, p)}) translateY(${lerp(-6, 0, p)}px)`;
      items.forEach((it, i) => {
        const sp = openHoldClose(t, 0.65 + i * 0.06, 0.32, 4.05, 0.3);
        it.style.opacity = sp;
        it.style.transform = `translateY(${lerp(-4, 0, sp)}px)`;
      });
      const hiIdx = t < 2.0 ? 0 : (t < 3.0 ? 2 : 3);
      hi.style.top = (8 + hiIdx * 38) + 'px';
      hi.style.opacity = clamp((p - 0.5) * 2);
    };
  },

  // 1.7 Elastic Shared Tab Capsule (Signal Vermilion × Obsidian Color-Blocking)
  '1.7'(el) {
    el.innerHTML = `
      <div style="width:560px;height:350px;background:radial-gradient(circle at 50% 24%,rgba(255,77,41,0.22),#0A0A0E 66%);display:flex;align-items:center;justify-content:center">
      <div style="width:450px;display:flex;flex-direction:column;gap:18px">
        <div class="d-tbar" style="position:relative;height:52px;padding:5px;border-radius:16px;background:rgba(255,255,255,.07);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 16px 36px -14px rgba(0,0,0,.7);display:grid;grid-template-columns:repeat(4,1fr);align-items:center">
          <div class="d-cap" style="position:absolute;top:5px;height:42px;border-radius:11px;background:linear-gradient(135deg in oklch,#FF5A36,#E11D48);box-shadow:0 8px 22px -6px rgba(255,90,54,.65);transform-origin:center center"></div>
          ${['Overview','Motion','Timing','Verify'].map((w,i)=>`<div class="d-t${i}" data-interactive="true" style="position:relative;z-index:2;text-align:center;font-size:13px;font-weight:600;cursor:pointer;padding:10px 0;user-select:none">${w}</div>`).join('')}
        </div>
        <div style="position:relative;height:120px;border-radius:20px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.09);overflow:hidden;display:flex;align-items:center;padding:0 24px">
          <div class="d-sub" style="font-size:17px;font-weight:600;color:#FAFAF8;letter-spacing:-0.02em">Single shared capsule</div>
        </div>
      </div></div>`;
    const cap = el.querySelector('.d-cap'), sub = el.querySelector('.d-sub');
    const tabs = [0,1,2,3].map(i => el.querySelector(`.d-t${i}`));
    const labels = ['Single shared capsule','Leading edge stretches 15%','Desktop runs at 2/3 speed','Interruptible mid-flight'];
    const hops = [{f:0,t:3,s:0.4,d:0.7},{f:3,t:1,s:2.0,d:0.65},{f:1,t:2,s:3.5,d:0.55},{f:2,t:0,s:4.9,d:0.7}];
    let manual = null; // { from, to, startMs, lastMs }
    tabs.forEach((tb, idx) => {
      tb.addEventListener('click', (e) => {
        e.stopPropagation();
        const now = performance.now();
        const prevIdx = manual ? manual.to : 0;
        manual = { from: prevIdx, to: idx, startMs: now, lastMs: now };
      });
    });
    return (T, mode = 'after') => {
      const slotW = (450 - 10) / 4;
      let cf = 0, ct = 0, u = 1;
      const now = performance.now();
      if (manual && (now - manual.lastMs) < 4200) {
        cf = manual.from;
        ct = manual.to;
        u = clamp((now - manual.startMs) / 420);
      } else {
        manual = null;
        const t = T % DUR;
        for (const h of hops) { if (t >= h.s && t < h.s + h.d) { cf = h.f; ct = h.t; u = (t - h.s) / h.d; break; } else if (t >= h.s + h.d) { cf = ct = h.t; u = 1; } }
      }
      const x0 = 5 + cf * slotW, x1 = 5 + ct * slotW;
      if (mode === 'before') {
        const snap = u > 0.5 ? x1 : x0;
        cap.style.left = snap + 'px'; cap.style.width = slotW + 'px'; cap.style.transform = 'scaleY(1)';
      } else {
        const lead = easeApple(clamp(u * 1.32)), trail = easeApple(clamp((u - 0.14) / 0.86));
        let lE = x1, rE = x1 + slotW;
        if (cf !== ct) { lE = x1 >= x0 ? lerp(x0, x1, trail) : lerp(x0, x1, lead); rE = x1 >= x0 ? lerp(x0 + slotW, x1 + slotW, lead) : lerp(x0 + slotW, x1 + slotW, trail); }
        const cw = Math.max(slotW, rE - lE);
        const sy = cf === ct ? 1 : (1 - Math.min(0.15, ((cw - slotW) / slotW) * 0.12));
        cap.style.left = lE + 'px'; cap.style.width = cw + 'px'; cap.style.transform = `scaleY(${sy})`;
      }
      const act = u > 0.35 ? ct : cf;
      tabs.forEach((tb, i) => tb.style.color = i === act ? '#FFF' : '#8E8E98');
      sub.textContent = labels[act];
    };
  },

  // 1.8 Orthogonal FLIP Layout Reorder
  '1.8'(el) {
    el.innerHTML = `
      <div style="position:relative;width:420px;height:210px">
        ${['Navigation','Card expand','Mini player','Tab pill'].map((name,i)=>`
          <div class="d-f${i}" style="position:absolute;width:200px;height:94px;border-radius:16px;background:#FFF;border:1px solid rgba(13,13,15,.08);box-shadow:0 8px 22px -10px rgba(13,13,15,.14);padding:16px;display:flex;flex-direction:column;justify-content:space-between">
            <span style="width:9px;height:9px;border-radius:99px;background:${['#0D0D0F','#3B9EFF','#10B981','#8E8E98'][i]}"></span>
            <span style="font-size:14px;font-weight:600;color:#0D0D0F">${name}</span>
          </div>`).join('')}
      </div>`;
    const cards = [0,1,2,3].map(i => el.querySelector(`.d-f${i}`));
    const g = [{x:0,y:0},{x:220,y:0},{x:0,y:112},{x:220,y:112}];
    const alt = [g[1], g[3], g[0], g[2]];
    return (T) => {
      const p = openHoldClose(T % DUR, 0.7, 0.9, 3.6, 0.9);
      cards.forEach((c, i) => {
        c.style.transform = `translate(${lerp(g[i].x, alt[i].x, p)}px, ${lerp(g[i].y, alt[i].y, p)}px)`;
      });
    };
  },

  // 2.1 Auto-Height Dynamic Island
  '2.1'(el) {
    el.innerHTML = `
      <div class="d-isl" style="position:relative;background:#0D0D0F;color:#FAFAF8;overflow:hidden;box-shadow:0 20px 48px -14px rgba(13,13,15,.32)">
        <div class="d-s0" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:9px;font-size:14px;font-weight:500"><span style="width:8px;height:8px;border-radius:99px;background:#34D399"></span>Ready</div>
        <div class="d-s1" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:space-between;padding:0 22px">
          <div><div style="font-size:14px;font-weight:600">Analyzing motion</div><div style="font-size:12px;color:#8E8E98">Spring continuity</div></div>
          <div style="display:flex;gap:3px;align-items:center;height:18px">${[0,1,2,3].map(i=>`<span class="d-w${i}" style="width:3px;border-radius:99px;background:#6EC4FF"></span>`).join('')}</div>
        </div>
        <div class="d-s2" style="position:absolute;inset:0;padding:18px 22px;display:flex;flex-direction:column;justify-content:space-between">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:14px;font-weight:600"><span><span style="color:#34D399;margin-right:6px">✓</span>Verified</span><span style="font-size:12px;color:#8E8E98">60 fps</span></div>
          <div style="padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.06);display:flex;justify-content:space-between;font-size:12px"><span>Zero layout shift</span><span style="color:#6EC4FF">0.00 CLS</span></div>
        </div>
      </div>`;
    const isl = el.querySelector('.d-isl'), st = [0,1,2].map(i => el.querySelector(`.d-s${i}`)), wb = [0,1,2,3].map(i => el.querySelector(`.d-w${i}`));
    const dims = [{w:136,h:46,r:23},{w:320,h:76,r:24},{w:350,h:122,r:22}];
    return (T) => {
      const t = T % DUR, seg = Math.floor(t / 2.0) % 3, lt = t - seg * 2.0, prev = (seg + 2) % 3;
      const u = clamp(lt / 0.56), e = easeSpring(u);
      isl.style.width = lerp(dims[prev].w, dims[seg].w, e) + 'px';
      isl.style.height = lerp(dims[prev].h, dims[seg].h, e) + 'px';
      isl.style.borderRadius = lerp(dims[prev].r, dims[seg].r, e) + 'px';
      st.forEach((s, i) => {
        if (i === prev && u < 0.35) s.style.opacity = 1 - u / 0.35;
        else if (i === seg) s.style.opacity = easeApple(clamp((u - 0.34) / 0.62));
        else s.style.opacity = 0;
      });
      wb.forEach((b, i) => b.style.height = (5 + Math.abs(Math.sin(T * 6 + i * 1.1)) * 13) + 'px');
    };
  },

  // 2.2 Morphing Action Button
  '2.2'(el) {
    el.innerHTML = `
      <div class="d-btn" style="position:relative;height:58px;border-radius:999px;background:#FAFAF8;color:#0D0D0F;display:flex;align-items:center;justify-content:center;overflow:hidden;box-shadow:0 18px 40px -10px rgba(0,0,0,.75)">
        <div class="d-i" style="position:absolute;font-size:15px;font-weight:600;white-space:nowrap">Send payment</div>
        <div class="d-l" style="position:absolute"><div class="d-r" style="width:22px;height:22px;border-radius:99px;border:2.5px solid rgba(13,13,15,.16);border-top-color:#0D0D0F"></div></div>
        <div class="d-d" style="position:absolute;display:flex;align-items:center;gap:8px;font-size:15px;font-weight:600;white-space:nowrap"><span style="width:20px;height:20px;border-radius:99px;background:#10B981;color:#FFF;display:inline-flex;align-items:center;justify-content:center;font-size:11px">✓</span>Sent</div>
      </div>`;
    const btn = el.querySelector('.d-btn'), iE = el.querySelector('.d-i'), lE = el.querySelector('.d-l'), dE = el.querySelector('.d-d'), rE = el.querySelector('.d-r');
    return (T) => {
      const t = (T + 0.4) % DUR;
      let w = 180, sc = 1, iA = 0, lA = 0, dA = 0;
      if (t < 0.7) { w = 180; iA = 1; }
      else if (t < 1.0) { sc = 1 - Math.sin(((t - 0.7) / 0.3) * Math.PI) * 0.06; w = 180; iA = 1; }
      else if (t < 1.5) { const p = easeApple((t - 1.0) / 0.5); w = lerp(180, 58, p); iA = clamp(1 - p / 0.34); lA = clamp((p - 0.48) / 0.45); }
      else if (t < 2.8) { w = 58; lA = 1; }
      else if (t < 3.4) { const p = easeSpring((t - 2.8) / 0.6); w = lerp(58, 126, p); lA = clamp(1 - p / 0.32); dA = clamp((p - 0.44) / 0.46); }
      else if (t < 4.9) { w = 126; dA = 1; }
      else if (t < 5.6) { const p = easeApple((t - 4.9) / 0.7); w = lerp(126, 180, p); dA = clamp(1 - p / 0.32); iA = clamp((p - 0.48) / 0.45); }
      else { w = 180; iA = 1; }
      btn.style.width = w + 'px'; btn.style.transform = `scale(${sc})`;
      iE.style.opacity = iA; lE.style.opacity = lA; dE.style.opacity = dA;
      rE.style.transform = `rotate(${t * 480}deg)`;
    };
  },

  // 2.3 Stacked Toast Deck
  '2.3'(el) {
    el.innerHTML = `
      <div style="position:relative;width:360px;height:230px">
        ${[
          {c:'#8E8E98',t:'Export ready',s:'render_60fps.mp4',tm:'2m'},
          {c:'#6EC4FF',t:'Build deployed',s:'Edge production live',tm:'18s'},
          {c:'#34D399',t:'Payment received',s:'$2,840.00 settled',tm:'Now'}
        ].map((m,idx)=>`
          <div class="d-t${2-idx}" style="position:absolute;left:0;right:0;height:64px;border-radius:16px;background:#14151B;border:1px solid rgba(255,255,255,.10);box-shadow:0 12px 30px -8px rgba(0,0,0,.75);padding:0 16px;display:flex;align-items:center;justify-content:space-between;transform-origin:center top">
            <div style="display:flex;align-items:center;gap:12px"><span style="width:8px;height:8px;border-radius:99px;background:${m.c}"></span><div><div style="font-size:13px;font-weight:600;color:#FAFAF8">${m.t}</div><div style="font-size:11px;color:#8E8E98">${m.s}</div></div></div>
            <span style="font-size:11px;color:#6E6E78">${m.tm}</span>
          </div>`).join('')}
      </div>`;
    const cards = [0,1,2].map(i => el.querySelector(`.d-t${i}`));
    const st = [{y:92,s:1,a:1},{y:78,s:0.93,a:0.74},{y:64,s:0.86,a:0.45}];
    const ex = [{y:8,s:1,a:1},{y:84,s:1,a:1},{y:160,s:1,a:1}];
    return (T) => {
      const open = openHoldClose((T + 0.6) % DUR, 0.85, 0.85, 3.8, 0.85);
      cards.forEach((c, i) => {
        c.style.transform = `translateY(${lerp(st[i].y, ex[i].y, open)}px) scale(${lerp(st[i].s, ex[i].s, open)})`;
        c.style.opacity = lerp(st[i].a, ex[i].a, open);
      });
    };
  },

  // 2.4 Tabular Odometer Counter (Braun Warm Stone × Obsidian × Botanical Emerald)
  '2.4'(el) {
    el.innerHTML = `
      <div style="width:560px;height:350px;background:linear-gradient(155deg,#F2EDE2 0%,#E8E1D3 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px">
        <div style="font-size:11.5px;font-family:var(--font-mono);font-weight:600;letter-spacing:0.06em;color:#6E685B">TREASURY LEDGER · USD</div>
        <div style="display:inline-flex;align-items:center;font-size:62px;font-weight:600;letter-spacing:-0.035em;font-variant-numeric:tabular-nums;color:#111113;height:66px;line-height:66px">
          <span style="color:#857E70;font-weight:500">$</span>
          <span style="height:66px;overflow:hidden"><span class="d-n0" style="display:flex;flex-direction:column"></span></span>
          <span style="color:#857E70">,</span>
          <span style="height:66px;overflow:hidden"><span class="d-n1" style="display:flex;flex-direction:column"></span></span>
          <span style="height:66px;overflow:hidden"><span class="d-n2" style="display:flex;flex-direction:column"></span></span>
          <span style="height:66px;overflow:hidden"><span class="d-n3" style="display:flex;flex-direction:column"></span></span>
          <span style="color:#857E70">.</span>
          <span style="height:66px;overflow:hidden"><span class="d-n4" style="display:flex;flex-direction:column"></span></span>
          <span style="height:66px;overflow:hidden"><span class="d-n5" style="display:flex;flex-direction:column"></span></span>
        </div>
        <div style="padding:6px 15px;border-radius:999px;background:#0D2E24;font-size:13px;font-weight:600;color:#C8FF3D;box-shadow:0 10px 24px -12px rgba(13,46,36,.55)"><span style="display:inline-block;width:7px;height:7px;border-radius:99px;background:#C8FF3D;margin-right:7px"></span>+$1,566.50</div>
      </div>`;
    const strips = [0,1,2,3,4,5].map(i => {
      const s = el.querySelector(`.d-n${i}`);
      s.innerHTML = '0123456789'.split('').map(d => `<span>${d}</span>`).join('');
      return s;
    });
    const a = [1,2,8,0,0,0], b = [2,8,4,6,5,0];
    return (T) => {
      const p = openHoldClose(T % DUR, 0.65, 0.95, 3.55, 0.95);
      strips.forEach((s, i) => {
        const st = clamp(p * 1.24 - i * 0.045);
        s.style.transform = `translateY(${-lerp(a[i], b[i], st) * 66}px)`;
      });
    };
  },

  // 2.5 Calm AI Streaming & Thinking
  '2.5'(el) {
    const words = 'Interfaces feel calm when motion carries spatial memory.'.split(' ');
    el.innerHTML = `
      <div style="width:430px;display:flex;flex-direction:column;gap:14px">
        <div class="d-th" style="border-radius:14px;background:rgba(13,13,15,.038);border:1px solid rgba(13,13,15,.06);overflow:hidden">
          <div style="height:38px;padding:0 14px;display:flex;align-items:center;justify-content:space-between;font-size:12px;font-weight:500;color:#5C5C66">
            <span><span style="display:inline-block;width:6px;height:6px;border-radius:99px;background:#3B9EFF;margin-right:8px"></span><span class="d-tl">Thinking...</span></span><span>⌄</span>
          </div>
          <div class="d-tb" style="padding:0 14px 12px;font-size:11.5px;line-height:1.5;color:#7A7A85">Measuring bounds, preserving anchor, fading past 50%.</div>
        </div>
        <div class="d-pr" style="position:relative;font-size:21px;font-weight:500;line-height:1.45;color:#0D0D0F;min-height:70px">
          ${words.map((w,i)=>`<span class="d-w${i}" style="display:inline-block;margin-right:0.24em">${w}</span>`).join('')}
          <span class="d-dot" style="position:absolute;width:9px;height:9px;border-radius:99px;background:#0D0D0F"></span>
        </div>
      </div>`;
    const th = el.querySelector('.d-th'), tl = el.querySelector('.d-tl'), tb = el.querySelector('.d-tb'), dot = el.querySelector('.d-dot');
    const ws = words.map((_, i) => el.querySelector(`.d-w${i}`));
    return (T) => {
      const t = T % DUR;
      let op = 1;
      if (t >= 1.3 && t < 1.9) op = 1 - easeApple((t - 1.3) / 0.6);
      else if (t >= 1.9 && t < 5.3) op = 0;
      else if (t >= 5.3) op = easeApple((t - 5.3) / 0.7);
      th.style.height = lerp(38, 86, op) + 'px';
      tb.style.opacity = clamp((op - 0.35) / 0.55);
      tl.textContent = (t < 1.6 || t > 5.4) ? 'Thinking...' : 'Thought for 1.2s';
      const rf = 1 - smoothstep(5.1, 5.55, t);
      let last = null;
      ws.forEach((w, i) => {
        const wp = easeApple(clamp((t - (1.75 + i * 0.16)) / 0.32));
        w.style.opacity = wp * rf;
        w.style.transform = `translateY(${lerp(5, 0, wp)}px)`;
        if (wp > 0.08) last = w;
      });
      dot.style.opacity = smoothstep(1.65, 1.9, t) * rf;
      dot.style.left = (last ? last.offsetLeft + last.offsetWidth + 5 : 0) + 'px';
      dot.style.top = (last ? last.offsetTop + 12 : 12) + 'px';
    };
  },

  // 2.6 Directional Step Sheet
  '2.6'(el) {
    el.innerHTML = `
      <div style="width:360px;border-radius:22px;background:#FAFAF8;color:#0D0D0F;overflow:hidden;box-shadow:0 24px 56px -14px rgba(0,0,0,.85)">
        <div style="height:46px;padding:0 20px;border-bottom:1px solid rgba(13,13,15,.06);display:flex;align-items:center;justify-content:space-between">
          <span class="d-sl" style="font-size:12px;font-weight:600;color:#7A7A85">Step 1 of 3</span>
          <div style="display:flex;gap:5px">${[0,1,2].map(i=>`<span class="d-p${i}" style="height:5px;border-radius:99px"></span>`).join('')}</div>
        </div>
        <div class="d-vp" style="position:relative;overflow:hidden">
          <div class="d-s0" style="position:absolute;inset:0;padding:18px 20px"><div style="font-size:17px;font-weight:600">Choose speed</div><div style="margin-top:10px;display:flex;flex-direction:column;gap:7px"><div style="padding:9px 12px;border-radius:10px;background:#0D0D0F;color:#FFF;display:flex;justify-content:space-between;font-size:12px"><span>Standard</span><span>Free</span></div><div style="padding:9px 12px;border-radius:10px;background:rgba(13,13,15,.05);display:flex;justify-content:space-between;font-size:12px"><span>Instant</span><span>$1.50</span></div></div></div>
          <div class="d-s1" style="position:absolute;inset:0;padding:18px 20px"><div style="font-size:17px;font-weight:600">Confirm transfer</div><div style="font-size:12px;color:#6E6E78;margin-top:6px">Sending $2,840.00 with zero jump.</div></div>
          <div class="d-s2" style="position:absolute;inset:0;padding:18px 20px"><div style="font-size:17px;font-weight:600"><span style="color:#10B981;margin-right:6px">✓</span>Complete</div><div style="font-size:12px;color:#6E6E78;margin-top:6px">Height adapted across all 3 steps.</div></div>
        </div>
      </div>`;
    const vp = el.querySelector('.d-vp'), sl = el.querySelector('.d-sl');
    const ds = [0,1,2].map(i => el.querySelector(`.d-p${i}`)), ss = [0,1,2].map(i => el.querySelector(`.d-s${i}`));
    const hs = [148, 94, 114];
    return (T) => {
      const t = (T + 0.6) % DUR, seg = Math.floor(t / 2.0) % 3, lt = t - seg * 2.0, prev = (seg + 2) % 3;
      const u = clamp(lt / 0.6), e = easeApple(u);
      vp.style.height = lerp(hs[prev], hs[seg], e) + 'px';
      sl.textContent = `Step ${seg + 1} of 3`;
      ds.forEach((d, i) => { d.style.width = i === seg ? '18px' : '5px'; d.style.background = i === seg ? '#0D0D0F' : 'rgba(13,13,15,.16)'; });
      ss.forEach((s, i) => {
        if (i === prev && u < 0.34) { s.style.opacity = 1 - u / 0.34; s.style.transform = `translateX(${-u * 60}px)`; }
        else if (i === seg) { const ip = easeApple(clamp((u - 0.44) / 0.56)); s.style.opacity = ip; s.style.transform = `translateX(${(1 - ip) * 26}px)`; }
        else s.style.opacity = 0;
      });
    };
  },
};
