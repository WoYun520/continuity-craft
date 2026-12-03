import { createScaledStage } from './math.js';
import { DEMOS_1_2 } from './engine-1-2.js';
import { DEMOS_3_4 } from './engine-3-4.js';
import { DEMOS_5_6 } from './engine-5-6.js';
import { DEMOS_7_8 } from './engine-7-8.js';
import { DEMOS_9 } from './engine-9.js';

export const DEMO_MAP = {
  ...DEMOS_1_2,
  ...DEMOS_3_4,
  ...DEMOS_5_6,
  ...DEMOS_7_8,
  ...DEMOS_9,
};

export const LOOP_DURATION = 6.0;

// Simulates naive Default AI transitions: abrupt stepped teleportation, zero spring, zero continuity
export function quantizeBeforeTime(T) {
  const cycle = ((T % LOOP_DURATION) + LOOP_DURATION) % LOOP_DURATION;
  return cycle < 2.2 ? 0.05 : (cycle < 4.4 ? 2.35 : 0.05);
}

// Studies whose own shader/logic handles mode === 'before' continuously (e.g. flat blur vs WebGL refraction)
const CONTINUOUS_BEFORE_IDS = new Set(['5.1', '5.2', '3.6', '3.2', '9.1']);

export class DemoScheduler {
  constructor() {
    this.entries = new Map();
    this.listeners = new Set();
    this.slowMo = false;
    this.paused = false;
    this.virtualT = 0;
    this.lastNow = performance.now();
    this.rafId = null;

    this.io = new IntersectionObserver(
      (records) => {
        for (const rec of records) {
          const item = this.entries.get(rec.target);
          if (item) {
            item.visible = rec.isIntersecting;
            if (item.visible) {
              this.tickEntry(item);
            }
          }
        }
      },
      { rootMargin: '140px 0px' }
    );

    this.start();
  }

  onFrame(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  getVirtualT() {
    return this.virtualT;
  }

  getLoopTime() {
    return ((this.virtualT % LOOP_DURATION) + LOOP_DURATION) % LOOP_DURATION;
  }

  setLoopTime(seconds) {
    const clamped = Math.max(0, Math.min(LOOP_DURATION - 0.001, seconds));
    const baseLoops = Math.floor(this.virtualT / LOOP_DURATION) * LOOP_DURATION;
    this.virtualT = Math.max(0, baseLoops) + clamped;
    this.flushFrame();
  }

  flushFrame() {
    for (const item of this.entries.values()) {
      if (item.alwaysActive || item.visible) {
        this.tickEntry(item);
      }
    }
    const loopT = this.getLoopTime();
    for (const fn of this.listeners) {
      try { fn(loopT, this.virtualT); } catch {}
    }
  }

  tickEntry(item) {
    try {
      const t = (item.mode === 'before' && !CONTINUOUS_BEFORE_IDS.has(item.id))
        ? quantizeBeforeTime(this.virtualT)
        : this.virtualT;
      item.tick(t, item.mode);
    } catch (e) {
      console.warn(`Demo ${item.id} tick error:`, e);
    }
  }

  setSlowMo(flag) {
    this.slowMo = Boolean(flag);
  }

  setPaused(flag) {
    this.paused = Boolean(flag);
  }

  setWallMode(mode) {
    for (const item of this.entries.values()) {
      if (item.lockedMode) continue;
      item.mode = mode;
      item.stageEl.classList.toggle('mode-before', mode === 'before');
      if (item.alwaysActive || item.visible) this.tickEntry(item);
    }
  }

  mount(id, container, { alwaysActive = false, mode = 'after', lockedMode = false } = {}) {
    const factory = DEMO_MAP[id];
    if (!factory) {
      container.innerHTML = `<div style="font-size:13px;opacity:.5">Study ${id}</div>`;
      return () => {};
    }

    const stage = createScaledStage(container);
    if (mode === 'before') stage.inner.classList.add('mode-before');
    const res = factory(stage.inner);
    const tick = typeof res === 'function' ? res : res?.tick || (() => {});
    const demoDestroy = typeof res === 'object' && typeof res?.destroy === 'function' ? res.destroy : null;

    const entry = {
      id,
      tick,
      mode,
      lockedMode,
      stageEl: stage.inner,
      visible: alwaysActive,
      alwaysActive,
      destroy: () => {
        if (demoDestroy) demoDestroy();
        stage.destroy();
        container.innerHTML = '';
      },
    };

    this.entries.set(container, entry);
    if (!alwaysActive) this.io.observe(container);

    this.tickEntry(entry);

    return () => {
      if (!alwaysActive) this.io.unobserve(container);
      this.entries.delete(container);
      entry.destroy();
    };
  }

  start() {
    if (this.rafId !== null) return;
    this.lastNow = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - this.lastNow) / 1000));
      this.lastNow = now;
      if (!this.paused) {
        this.virtualT += dt * (this.slowMo ? 0.3 : 1.0);
      }
      this.flushFrame();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }
}
