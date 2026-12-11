// Pure JavaScript RK4 Spring Physics Solver for ELEVATE 5-Plane DOM Elevation Inspector (MIT)

const BASE_Z = [-84, -30, 24, 82, 136];
const BASE_SHADOW_BLUR = [0, 12, 24, 34, 28];
const BASE_SHADOW_ALPHA = [0, 0.14, 0.14, 0.22, 0.24];

const layerZ = new Float32Array(5);
const layerZV = new Float32Array(5);
const layerX = new Float32Array(5);
const layerXV = new Float32Array(5);
const layerOp = new Float32Array([1, 1, 1, 1, 1]);
const layerOpV = new Float32Array(5);
const out = new Float32Array(28);

let explode = 0;
let explodeV = 0;
let rotY = 0;
let rotYV = 0;
let rotX = 0;
let rotXV = 0;

function rk4Step(x, v, target, k, c, dt) {
  const a1 = (target - x) * k - v * c;
  const x2 = x + v * dt * 0.5;
  const v2 = v + a1 * dt * 0.5;
  const a2 = (target - x2) * k - v2 * c;
  const x3 = x + v2 * dt * 0.5;
  const v3 = v + a2 * dt * 0.5;
  const a3 = (target - x3) * k - v3 * c;
  const x4 = x + v3 * dt;
  const v4 = v + a3 * dt;
  const a4 = (target - x4) * k - v4 * c;
  return [
    x + ((v + 2 * v2 + 2 * v3 + v4) * dt) / 6,
    v + ((a1 + 2 * a2 + 2 * a3 + a4) * dt) / 6,
  ];
}

export function initElevatePhysics() {
  explode = 0;
  explodeV = 0;
  rotY = 0;
  rotYV = 0;
  rotX = 0;
  rotXV = 0;
  for (let i = 0; i < 5; i++) {
    layerZ[i] = 0;
    layerZV[i] = 0;
    layerX[i] = 0;
    layerXV[i] = 0;
    layerOp[i] = 1;
    layerOpV[i] = 0;
  }
}

export function pulseElevateLayer(layerIdx, impulse = 220) {
  if (layerIdx >= 0 && layerIdx < 5) {
    layerZV[layerIdx] += impulse;
  }
}

export function stepElevatePhysics({
  explodeTarget = 0,
  spacingMul = 1.0,
  targetRotY = 0,
  targetRotX = 0,
  hoveredIdx = -1,
  visMask = 0b11111,
  shadowGain = 1.0,
  dt = 1 / 60,
}) {
  const step = Math.min(0.032, Math.max(0.002, dt));

  [explode, explodeV] = rk4Step(explode, explodeV, explodeTarget, 165, 22, step);
  [rotY, rotYV] = rk4Step(rotY, rotYV, targetRotY, 150, 21, step);
  [rotX, rotXV] = rk4Step(rotX, rotXV, targetRotX, 150, 21, step);

  for (let i = 0; i < 5; i++) {
    const isVis = ((visMask >> i) & 1) !== 0;
    const isHov = hoveredIdx === i && explode > 0.15;
    const targetZ = BASE_Z[i] * spacingMul * explode + (isHov ? 18 : 0);
    const targetX = isHov ? 132 : 0;
    const targetOp = isVis ? (hoveredIdx >= 0 && hoveredIdx !== i && explode > 0.15 ? 0.42 : 1.0) : 0.0;

    [layerZ[i], layerZV[i]] = rk4Step(layerZ[i], layerZV[i], targetZ, 210, 22, step);
    [layerX[i], layerXV[i]] = rk4Step(layerX[i], layerXV[i], targetX, 200, 24, step);
    [layerOp[i], layerOpV[i]] = rk4Step(layerOp[i], layerOpV[i], targetOp, 180, 24, step);

    out[i] = layerZ[i];
    out[5 + i] = layerX[i];
    out[10 + i] = Math.max(0, Math.min(1, layerOp[i]));
    out[15 + i] = (BASE_SHADOW_BLUR[i] + explode * i * 7.5) * shadowGain;
    out[20 + i] = Math.min(0.45, BASE_SHADOW_ALPHA[i] * (1.0 + explode * 0.25) * shadowGain);
  }

  out[25] = rotY;
  out[26] = rotX;
  out[27] = explode;
  return out;
}
