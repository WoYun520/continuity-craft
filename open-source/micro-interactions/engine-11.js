import { clamp, attachStagePointer, STAGE_W, STAGE_H } from './math.js';
import { RK4Spring } from './physics-core.js';

const DUR = 6.0;

export const DEMOS_11 = {
  // 11.1 Thermal Receipt Tear (Historical Physical Original) — Drag down to rip cleanly along perforation
  '11.1'(el) {
    el.style.background = '#F6F6F6';
    const wrap = document.createElement('div');
    wrap.style.cssText = 'width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;user-select:none;font-family:"Inter",-apple-system,sans-serif;overflow:hidden;';

    const stub = document.createElement('div');
    stub.style.cssText = 'width:260px;height:30px;border-radius:10px 10px 0 0;background:#111113;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,0.62);font-size:11.5px;letter-spacing:0.06em;';
    stub.textContent = 'CONTINUITY PRINT';

    const paper = document.createElement('div');
    paper.style.cssText = `
      width:244px;background:#FFFFFF;padding:18px 20px 22px;box-sizing:border-box;
      border-radius:0 0 12px 12px;cursor:grab;touch-action:none;
      box-shadow:0 22px 48px -18px rgba(17,17,19,0.20);will-change:transform,opacity;
    `;
    paper.innerHTML = `
      <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600;color:#111113"><span>Espresso Double</span><span style="font-variant-numeric:tabular-nums">$4.80</span></div>
      <div style="display:flex;justify-content:space-between;font-size:13px;color:#5F5F67;margin-top:8px"><span>Oat Flat White</span><span style="font-variant-numeric:tabular-nums">$5.40</span></div>
      <div style="display:flex;justify-content:space-between;font-size:15px;font-weight:700;color:#111113;margin-top:16px"><span>Total</span><span style="font-variant-numeric:tabular-nums">$10.20</span></div>
      <div id="receipt-cue" style="font-size:12px;color:#5F5F67;margin-top:14px;text-align:center">Pull down to tear</div>
    `;

    wrap.append(stub, paper);
    el.appendChild(wrap);

    const cue = paper.querySelector('#receipt-cue');
    const sy = new RK4Spring(0, { stiffness: 260, damping: 22 });
    const sr = new RK4Spring(0, { stiffness: 220, damping: 18 });
    let dragging = false;
    let startY = 0;
    let torn = false;
    let userTouched = false;

    paper.addEventListener('pointerdown', (e) => {
      userTouched = true;
      if (torn) {
        torn = false;
        sy.setTarget(0); sr.setTarget(0);
        cue.textContent = 'Pull down to tear';
        return;
      }
      dragging = true;
      startY = e.clientY;
      paper.setPointerCapture(e.pointerId);
    });
    paper.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dy = clamp(e.clientY - startY, 0, 120);
      sy.setTarget(dy * 0.65);
      sr.setTarget(dy * 0.06);
      if (dy > 76) {
        dragging = false;
        torn = true;
        sy.setTarget(96);
        sr.setTarget(5.5);
        cue.textContent = 'Torn — click to reprint';
      }
    });
    const end = () => {
      if (!dragging) return;
      dragging = false;
      if (!torn) { sy.setTarget(0); sr.setTarget(0); }
    };
    paper.addEventListener('pointerup', end);
    paper.addEventListener('pointercancel', end);

    return {
      tick(T, mode = 'after') {
        if (!userTouched) {
          const t = T % DUR;
          const autoTear = t > 2.4 && t < 4.6;
          if (mode === 'before') {
            sy.snap(autoTear ? 82 : 0);
            sr.snap(0);
          } else {
            sy.setTarget(autoTear ? 88 : (t > 1.4 && t <= 2.4 ? (t - 1.4) * 32 : 0));
            sr.setTarget(autoTear ? 4.5 : 0);
            sy.step(0.016); sr.step(0.016);
          }
          cue.textContent = autoTear ? 'Torn cleanly' : 'Pull down to tear';
        } else {
          if (mode === 'before') { sy.snap(sy.target); sr.snap(0); }
          else { sy.step(0.016); sr.step(0.016); }
        }
        paper.style.transform = `translate3d(0, ${sy.value.toFixed(1)}px, 0) rotate(${sr.value.toFixed(2)}deg)`;
      },
      destroy() {},
    };
  },

  // 11.2 Peelable Tactile Sticker (Historical Physical Original) — Drag across to peel with curl lighting
  '11.2'(el) {
    el.style.background = '#F6F6F6';
    const wrap = document.createElement('div');
    wrap.style.cssText = 'width:100%;height:100%;display:flex;align-items:center;justify-content:center;user-select:none;font-family:"Inter",-apple-system,sans-serif;';

    const slot = document.createElement('div');
    slot.style.cssText = 'position:relative;width:290px;height:176px;border-radius:24px;background:#EAEAEF;display:flex;align-items:center;justify-content:center;cursor:grab;touch-action:none;';
    slot.innerHTML = '<span style="font-size:14px;font-weight:600;color:#5F5F67">Edition 2026 Verified</span>';

    const sticker = document.createElement('div');
    sticker.style.cssText = `
      position:absolute;inset:0;border-radius:24px;overflow:hidden;
      background:#111113;color:#FFFFFF;padding:24px;box-sizing:border-box;
      display:flex;flex-direction:column;justify-content:space-between;
      box-shadow:0 24px 52px -18px rgba(17,17,19,0.34);will-change:clip-path;
    `;
    sticker.innerHTML = `
      <div style="font-size:13px;color:rgba(255,255,255,0.62)">Peelable Seal</div>
      <div style="font-size:24px;font-weight:600;letter-spacing:-0.03em">Drag to peel</div>
    `;

    const curl = document.createElement('div');
    curl.style.cssText = `
      position:absolute;top:0;bottom:0;width:54px;border-radius:16px;pointer-events:none;
      background:linear-gradient(90deg,rgba(255,255,255,0.96) 0%,#E5E5EC 58%,rgba(17,17,19,0.22) 100%);
      box-shadow:-12px 0 28px rgba(17,17,19,0.22);will-change:transform,opacity;
    `;

    slot.append(sticker, curl);
    wrap.appendChild(slot);
    el.appendChild(wrap);

    const sp = new RK4Spring(0, { stiffness: 260, damping: 24 });
    let dragging = false;
    let userVal = null;

    const update = (e) => {
      const r = slot.getBoundingClientRect();
      userVal = clamp(1 - (e.clientX - r.left) / Math.max(1, r.width), 0, 0.92);
    };
    slot.addEventListener('pointerdown', (e) => { dragging = true; slot.setPointerCapture(e.pointerId); update(e); });
    slot.addEventListener('pointermove', (e) => { if (dragging) update(e); });
    slot.addEventListener('pointerup', () => { dragging = false; userVal = userVal > 0.55 ? 0.88 : 0; });

    return {
      tick(T, mode = 'after') {
        const auto = 0.5 + 0.42 * Math.sin(((T % DUR) / DUR) * Math.PI * 2 - 1.2);
        const tgt = userVal !== null ? userVal : auto;
        if (mode === 'before') sp.snap(tgt);
        else { sp.setTarget(tgt); sp.step(0.016); }
        const pct = clamp(sp.value, 0, 0.96);
        sticker.style.clipPath = `inset(0 ${(pct * 100).toFixed(1)}% 0 0 round 24px)`;
        const x = (1 - pct) * 290 - 26;
        curl.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) scaleX(${(0.45 + Math.sin(pct * Math.PI) * 0.75).toFixed(3)})`;
        curl.style.opacity = pct > 0.03 && pct < 0.94 ? '1' : '0';
      },
      destroy() {},
    };
  },

  // 11.3 Aether Pixel Shred Delete (Historical Aether 25 Signature) — Click Delete for cyber-pixel dispersion
  '11.3'(el) {
    el.style.background = '#0E0E10';
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;overflow:hidden;font-family:"Inter",-apple-system,sans-serif;';

    const cvs = document.createElement('canvas');
    cvs.width = STAGE_W;
    cvs.height = STAGE_H;
    cvs.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';

    const card = document.createElement('div');
    card.style.cssText = `
      position:relative;z-index:2;width:348px;border-radius:20px;background:#1A1A20;color:#FFFFFF;
      padding:22px 24px;box-shadow:0 28px 64px rgba(0,0,0,0.65);display:flex;flex-direction:column;gap:16px;
      transition:opacity 180ms ease,transform 200ms ease;
    `;
    card.innerHTML = `
      <div>
        <div style="font-size:16px;font-weight:600;letter-spacing:-0.02em">Delete legacy workspace</div>
        <div style="font-size:13px;color:rgba(255,255,255,0.62);margin-top:4px">Pixel dispersion confirms irreversible removal</div>
      </div>
      <button type="button" id="aether-del" style="height:42px;border-radius:999px;border:none;background:#E86058;color:#FFFFFF;font-family:inherit;font-size:13.5px;font-weight:600;cursor:pointer">Confirm delete</button>
    `;

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.textContent = 'Restore card';
    resetBtn.style.cssText = 'position:absolute;z-index:3;height:40px;padding:0 18px;border-radius:999px;border:none;background:#FFFFFF;color:#111113;font-family:inherit;font-size:13px;font-weight:600;cursor:pointer;opacity:0;pointer-events:none;transition:opacity 200ms ease;';

    wrap.append(cvs, card, resetBtn);
    el.appendChild(wrap);

    const ctx = cvs.getContext('2d');
    const particles = [];
    let shredded = false;
    let userControlled = false;
    let lastAutoCycle = -1;

    function spawnShred() {
      particles.length = 0;
      const cx0 = (STAGE_W - 348) / 2;
      const cy0 = (STAGE_H - 134) / 2;
      const palette = ['#FFFFFF', '#E86058', '#3078F0', '#9CA3AF', '#52525B'];
      for (let gx = 0; gx < 348; gx += 7) {
        for (let gy = 0; gy < 134; gy += 7) {
          const dx = (cx0 + gx) - STAGE_W * 0.5;
          const dy = (cy0 + gy) - STAGE_H * 0.5;
          const dist = Math.hypot(dx, dy) + 1;
          particles.push({
            x: cx0 + gx,
            y: cy0 + gy,
            vx: (dx / dist) * (1.2 + Math.random() * 4.2) + (Math.random() - 0.5) * 2.4,
            vy: (dy / dist) * (1.0 + Math.random() * 3.6) - Math.random() * 2.2,
            size: 2.5 + Math.random() * 3.0,
            alpha: 1,
            color: gy > 82 ? '#E86058' : palette[(gx + gy) % palette.length],
          });
        }
      }
      shredded = true;
    }

    card.querySelector('#aether-del').addEventListener('click', () => {
      userControlled = true;
      spawnShred();
    });
    resetBtn.addEventListener('click', () => {
      userControlled = true;
      shredded = false;
      particles.length = 0;
    });

    return {
      tick(T, mode = 'after') {
        if (!userControlled) {
          const cycle = Math.floor(T / DUR);
          const t = T % DUR;
          if (t < 2.2) {
            shredded = false;
            particles.length = 0;
          } else if (t >= 2.2 && lastAutoCycle !== cycle) {
            lastAutoCycle = cycle;
            spawnShred();
          }
        }

        ctx.clearRect(0, 0, STAGE_W, STAGE_H);
        if (shredded) {
          card.style.opacity = '0';
          card.style.pointerEvents = 'none';
          resetBtn.style.opacity = userControlled ? '1' : '0';
          resetBtn.style.pointerEvents = userControlled ? 'auto' : 'none';

          if (mode !== 'before') {
            for (let i = 0; i < particles.length; i++) {
              const p = particles[i];
              p.x += p.vx;
              p.y += p.vy;
              p.vy += 0.08;
              p.alpha = Math.max(0, p.alpha - 0.014);
              if (p.alpha > 0.01) {
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = p.color;
                ctx.fillRect(p.x, p.y, p.size, p.size);
              }
            }
            ctx.globalAlpha = 1;
          }
        } else {
          card.style.opacity = '1';
          card.style.pointerEvents = 'auto';
          resetBtn.style.opacity = '0';
          resetBtn.style.pointerEvents = 'none';
        }
      },
      destroy() {},
    };
  },

  // 11.4 Molded White Clay Bas-Relief (Historical ATELIER 01 Teenage Engineering) — Overhead studio light tracks pointer & pads depress on click
  '11.4'(el) {
    el.style.background = '#ECECE9';
    const ptr = attachStagePointer(el);
    const wrap = document.createElement('div');
    wrap.style.cssText = 'width:100%;height:100%;display:flex;align-items:center;justify-content:center;padding:28px;box-sizing:border-box;user-select:none;';

    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,128px);grid-template-rows:repeat(2,118px);gap:18px;';

    const SHAPES = ['ring', 'dome', 'fins', 'reel', 'pill', 'dial'];
    const pads = SHAPES.map((kind, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', `Tactile pad ${i + 1}`);
      btn.style.cssText = `
        position:relative;border:none;border-radius:22px;background:#F5F5F2;cursor:pointer;
        display:flex;align-items:center;justify-content:center;will-change:transform,box-shadow;
      `;
      const glyph = document.createElement('div');
      if (kind === 'ring') glyph.style.cssText = 'width:52px;height:52px;border-radius:999px;background:#ECECE9;box-shadow:inset 4px 4px 10px rgba(17,17,19,0.12),inset -4px -4px 10px rgba(255,255,255,0.95);';
      else if (kind === 'dome') glyph.style.cssText = 'width:54px;height:54px;border-radius:999px;background:#F5F5F2;box-shadow:8px 8px 18px rgba(17,17,19,0.12),-6px -6px 14px rgba(255,255,255,0.96);';
      else if (kind === 'fins') glyph.innerHTML = '<div style="display:flex;gap:7px"><span style="width:6px;height:46px;border-radius:999px;background:#E2E2DE"></span><span style="width:6px;height:46px;border-radius:999px;background:#E2E2DE"></span><span style="width:6px;height:46px;border-radius:999px;background:#E2E2DE"></span></div>';
      else if (kind === 'reel') glyph.style.cssText = 'width:56px;height:56px;border-radius:999px;background:conic-gradient(from 0deg,#E5E5E0,#F8F8F5,#E5E5E0,#F8F8F5);';
      else if (kind === 'pill') glyph.style.cssText = 'width:66px;height:26px;border-radius:999px;background:#E86058;box-shadow:0 8px 18px rgba(232,96,88,0.30);';
      else glyph.style.cssText = 'width:46px;height:46px;border-radius:14px;background:#111113;';

      btn.appendChild(glyph);
      grid.appendChild(btn);

      const sp = new RK4Spring(0, { stiffness: 420, damping: 22 });
      btn.addEventListener('pointerdown', () => sp.setTarget(1));
      const release = () => sp.setTarget(0);
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointerleave', release);

      return { btn, glyph, kind, sp };
    });

    wrap.appendChild(grid);
    el.appendChild(wrap);

    return {
      tick(T, mode = 'after') {
        ptr.update();
        const phase = ((T % DUR) / DUR) * Math.PI * 2;
        const lx = ptr.active ? ptr.nx : Math.cos(phase) * 0.85;
        const ly = ptr.active ? ptr.ny : Math.sin(phase) * 0.65;

        pads.forEach((p, idx) => {
          const depth = mode === 'before' ? 0 : p.sp.step(0.016);
          const ox = (-lx * 14 * (1 - depth * 0.6)).toFixed(1);
          const oy = (-ly * 14 * (1 - depth * 0.6)).toFixed(1);
          const hx = (lx * 10).toFixed(1);
          const hy = (ly * 10).toFixed(1);
          p.btn.style.transform = `scale(${(1 - depth * 0.045).toFixed(4)})`;
          p.btn.style.boxShadow = mode === 'before'
            ? '0 4px 10px rgba(17,17,19,0.08)'
            : `${ox}px ${oy}px 24px rgba(17,17,19,0.13), ${hx}px ${hy}px 18px rgba(255,255,255,0.96)`;
          if (p.kind === 'reel') {
            p.glyph.style.transform = `rotate(${(T * 52 + idx * 20).toFixed(1)}deg)`;
          }
        });
      },
      destroy() { ptr.destroy(); },
    };
  },
};
