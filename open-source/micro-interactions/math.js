export function cubicBezier(x1, y1, x2, y2) {
  const sx = t => ((1 - 3*x2 + 3*x1)*t + (3*x2 - 6*x1))*t*t + 3*x1*t;
  const sy = t => ((1 - 3*y2 + 3*y1)*t + (3*y2 - 6*y1))*t*t + 3*y1*t;
  const dx = t => (3*(1 - 3*x2 + 3*x1)*t + 2*(3*x2 - 6*x1))*t + 3*x1;
  return x => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const err = sx(t) - x, d = dx(t);
      if (Math.abs(err) < 1e-5 || Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    return sy(Math.max(0, Math.min(1, t)));
  };
}

export const easeApple = cubicBezier(0.32, 0.72, 0, 1);
export const easeSpring = cubicBezier(0.20, 1.16, 0.34, 1);
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

export function openHoldClose(t, s, od, cs, cd) {
  if (t < s) return 0;
  if (t < s + od) return easeApple((t - s) / od);
  if (t < cs) return 1;
  if (t < cs + cd) return 1 - easeApple((t - cs) / cd);
  return 0;
}

export const STAGE_W = 560;
export const STAGE_H = 350;

export function createScaledStage(container) {
  container.innerHTML = '';
  const inner = document.createElement('div');
  inner.style.cssText = `position:relative;width:${STAGE_W}px;height:${STAGE_H}px;display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0;transform-origin:center center;`;
  container.appendChild(inner);

  const fit = () => {
    const r = container.getBoundingClientRect();
    if (r.width > 10 && r.height > 10) {
      const sc = Math.min(r.width / STAGE_W, r.height / STAGE_H);
      inner.style.transform = `scale(${sc.toFixed(4)})`;
    }
  };
  const ro = new ResizeObserver(fit);
  ro.observe(container);
  fit();

  return { inner, destroy: () => ro.disconnect() };
}

export const MAC_CURSOR_WHITE = `<svg width="20" height="22" viewBox="0 0 24 26" fill="none" style="position:absolute;pointer-events:none;z-index:20;filter:drop-shadow(0 4px 8px rgba(0,0,0,0.45))"><path d="M2 2L2 21L7.3 15.8L11.2 23.8L14.3 22.3L10.4 14.3L17.8 14.3L2 2Z" fill="#FFFFFF" stroke="#0D0D0F" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
export const MAC_CURSOR_DARK  = `<svg width="20" height="22" viewBox="0 0 24 26" fill="none" style="position:absolute;pointer-events:none;z-index:20;filter:drop-shadow(0 4px 8px rgba(0,0,0,0.22))"><path d="M2 2L2 21L7.3 15.8L11.2 23.8L14.3 22.3L10.4 14.3L17.8 14.3L2 2Z" fill="#0D0D0F" stroke="#FFFFFF" stroke-width="1.8" stroke-linejoin="round"/></svg>`;

export const INTERACTIVE_HINTS = {
  '1.7': 'Click tabs',
  '2.1': 'Click pill',
  '3.2': 'Drag slider',
  '3.3': 'Hover magnet',
  '3.4': 'Hover dock',
  '3.6': 'Tilt card',
  '4.5': 'Drag dial',
  '5.1': 'Move lens',
  '5.2': 'Slide glass',
  '5.4': 'Inspect pixels',
  '5.6': 'Move attractor',
  '6.2': 'Scrub chart',
  '6.6': 'Scrub audio',
  '7.1': 'Click items',
  '7.6': 'Drag split',
  '8.1': 'Click switch',
  '8.3': 'Press keys',
  '8.4': 'Drag encoder',
  '9.1': 'Move orb',
  '9.2': 'Toggle trace',
  '9.4': 'Click accept',
  '10.1': 'Click action',
  '10.2': 'Hold button',
  '10.3': 'Hover citation',
  '10.4': 'Click chips',
  '10.5': 'Switch draft',
  '10.6': 'Click accept',
  '10.7': 'Test code',
  '10.8': 'Archive / undo',
  '11.1': 'Pull to tear',
  '11.2': 'Drag to peel',
  '11.3': 'Confirm delete',
  '11.4': 'Press pads',
  '11.5': 'Trigger wave',
  '11.6': 'Decrypt key',
  '11.7': 'Verify / error',
  '11.8': 'Click anywhere',
  '12.1': 'Drag crystal',
  '12.2': 'Click segment',
  '12.3': 'Hold shutter',
  '12.4': 'Drag fader',
  '12.5': 'Wind lever',
  '12.6': 'Drop arm',
  '12.7': 'Click board',
  '12.8': 'Flick sheet',
};

export function attachStagePointer(el) {
  const ptr = {
    active: false,
    down: false,
    x: STAGE_W * 0.5,
    y: STAGE_H * 0.5,
    sx: STAGE_W * 0.5,
    sy: STAGE_H * 0.5,
    ux: 0.5,
    uy: 0.5,
    nx: 0,
    ny: 0,
    vx: 0,
    update(dt = 0.016) {
      const k = 1 - Math.exp(-16 * dt);
      const prevSx = this.sx;
      this.sx = lerp(this.sx, this.x, k);
      this.sy = lerp(this.sy, this.y, k);
      this.vx = (this.sx - prevSx) / Math.max(0.008, dt);
      this.ux = clamp(this.sx / STAGE_W, 0, 1);
      this.uy = clamp(this.sy / STAGE_H, 0, 1);
      this.nx = this.ux * 2 - 1;
      this.ny = this.uy * 2 - 1;
    },
  };

  const toStage = (e) => {
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    ptr.x = clamp(((e.clientX - r.left) / r.width) * STAGE_W, 0, STAGE_W);
    ptr.y = clamp(((e.clientY - r.top) / r.height) * STAGE_H, 0, STAGE_H);
  };

  const onMove = (e) => {
    toStage(e);
    ptr.active = true;
  };
  const onDown = (e) => {
    toStage(e);
    ptr.active = true;
    ptr.down = true;
  };
  const onUp = () => {
    ptr.down = false;
  };
  const onLeave = () => {
    ptr.active = false;
    ptr.down = false;
  };

  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerdown', onDown);
  window.addEventListener('pointerup', onUp);
  el.addEventListener('pointerleave', onLeave);

  ptr.destroy = () => {
    el.removeEventListener('pointermove', onMove);
    el.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointerup', onUp);
    el.removeEventListener('pointerleave', onLeave);
  };
  return ptr;
}
