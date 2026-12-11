// Pure JavaScript RK4 2nd-Order Spring Physics & Rubber-Band Resistance (MIT)

export class RK4Spring {
  constructor(initial = 0, { stiffness = 260, damping = 26, mass = 1 } = {}) {
    this.value = initial;
    this.velocity = 0;
    this.target = initial;
    this.stiffness = stiffness;
    this.damping = damping;
    this.mass = mass;
  }

  setTarget(next) {
    this.target = next;
  }

  impulse(dv) {
    this.velocity += dv;
  }

  snap(val) {
    this.value = val;
    this.target = val;
    this.velocity = 0;
  }

  step(dt = 0.016) {
    const h = Math.min(0.032, Math.max(0.001, dt));
    const k = this.stiffness;
    const c = this.damping;
    const m = Math.max(0.05, this.mass);
    const x = this.value;
    const v = this.velocity;
    const t = this.target;

    const a1 = ((t - x) * k - v * c) / m;
    const x2 = x + v * h * 0.5;
    const v2 = v + a1 * h * 0.5;
    const a2 = ((t - x2) * k - v2 * c) / m;
    const x3 = x + v2 * h * 0.5;
    const v3 = v + a2 * h * 0.5;
    const a3 = ((t - x3) * k - v3 * c) / m;
    const x4 = x + v3 * h;
    const v4 = v + a3 * h;
    const a4 = ((t - x4) * k - v4 * c) / m;

    this.value = x + ((v + 2 * v2 + 2 * v3 + v4) * h) / 6;
    this.velocity = v + ((a1 + 2 * a2 + 2 * a3 + a4) * h) / 6;
    return this.value;
  }
}

export function rubberBand(offset, limit, resistance = 0.55) {
  const abs = Math.abs(offset);
  const sign = offset < 0 ? -1 : 1;
  const max = Math.max(1, limit);
  return sign * ((abs * resistance * max) / (max + resistance * abs));
}

export const EASE_OUT_STRONG = 'cubic-bezier(0.23, 1, 0.32, 1)';
export const EASE_DRAWER = 'cubic-bezier(0.32, 0.72, 0, 1)';
