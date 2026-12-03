/* ================= GPU-Fast Pre-Baked Tactile Physical Material Textures =================
 * Generates seamless 2× Retina raster PNG tiles ONCE at startup via offscreen Canvas 2D,
 * avoiding slow CPU-rasterized SVG feTurbulence filters while delivering crisp, visible:
 *   1. Warm Stone / Linen Tabletop texture (--table-tex) for #E3DFD6 viewport surround
 *   2. Dual-Frequency Cotton Rag Paper texture (--paper-tex) with fine fibers + organic pulp mottle for #F8F6F1 sheet
 */

function valueNoise2D(x, y, period, seed) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);

  const hash = (ix, iy) => {
    const wx = ((ix % period) + period) % period;
    const wy = ((iy % period) + period) % period;
    let n = (wx * 374761393 + wy * 668265263 + seed * 1442695041) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177) | 0;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };

  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return (a + (b - a) * u) + ((c + (d - c) * u) - (a + (b - a) * u)) * v;
}

function buildCottonPaperTile(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const data = img.data;

  // Base warm archival cotton rag (#F8F6F1 -> 248, 246, 241)
  let rng = 20260401;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Seamless low-frequency organic cotton pulp clouds (tileable across 256px)
      const n1 = valueNoise2D((x / size) * 4, (y / size) * 4, 4, 17);
      const n2 = valueNoise2D((x / size) * 10, (y / size) * 10, 10, 41);
      const pulp = (n1 * 0.65 + n2 * 0.35 - 0.5) * 9.5; // +/- ~4.7 luminance cloud

      // Fine high-frequency cotton paper tooth (visible on 2x Retina)
      rng = (rng * 1664525 + 1013904223) >>> 0;
      const tooth = (((rng >>> 24) / 255) - 0.5) * 11.5;

      // Subtle warm fiber bias
      const delta = pulp + tooth;
      const idx = (y * size + x) * 4;
      data[idx] = Math.max(0, Math.min(255, Math.round(248 + delta)));
      data[idx + 1] = Math.max(0, Math.min(255, Math.round(246 + delta * 0.98)));
      data[idx + 2] = Math.max(0, Math.min(255, Math.round(241 + delta * 0.92)));
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  // Delicate ultra-fine organic cotton micro-fibers (wrapped seamlessly at tile boundaries)
  ctx.lineWidth = 0.65;
  for (let i = 0; i < 68; i++) {
    rng = (rng * 1664525 + 1013904223) >>> 0;
    const fx = (rng >>> 24) / 255 * size;
    rng = (rng * 1664525 + 1013904223) >>> 0;
    const fy = (rng >>> 24) / 255 * size;
    rng = (rng * 1664525 + 1013904223) >>> 0;
    const angle = (rng >>> 24) / 255 * Math.PI * 2;
    const len = 5 + (i % 9);
    const dark = i % 3 !== 0;
    ctx.strokeStyle = dark ? 'rgba(92, 82, 66, 0.085)' : 'rgba(255, 255, 255, 0.24)';
    const ex = fx + Math.cos(angle) * len;
    const ey = fy + Math.sin(angle) * len;
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        ctx.beginPath();
        ctx.moveTo(fx + ox, fy + oy);
        ctx.lineTo(ex + ox, ey + oy);
        ctx.stroke();
      }
    }
  }

  return canvas.toDataURL('image/png');
}

function buildStoneTableTile(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const data = img.data;

  // Base warm limestone / linen desk (#E3DFD6 -> 227, 223, 214)
  let rng = 9912345;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Broad organic stone/linen mottling
      const m1 = valueNoise2D((x / size) * 3, (y / size) * 3, 3, 73);
      const m2 = valueNoise2D((x / size) * 8, (y / size) * 8, 8, 129);
      const mottle = (m1 * 0.65 + m2 * 0.35 - 0.5) * 14.5;

      // Subtle cross-woven linen / brushed mineral grain
      const weave = (Math.sin(x * 1.57) * 0.5 + Math.cos(y * 1.57) * 0.5) * 1.3;

      rng = (rng * 1664525 + 1013904223) >>> 0;
      const grit = (((rng >>> 24) / 255) - 0.5) * 11.0;

      const delta = mottle + weave + grit;
      const idx = (y * size + x) * 4;
      data[idx] = Math.max(0, Math.min(255, Math.round(227 + delta)));
      data[idx + 1] = Math.max(0, Math.min(255, Math.round(223 + delta * 0.98)));
      data[idx + 2] = Math.max(0, Math.min(255, Math.round(214 + delta * 0.94)));
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/png');
}

export function initMaterialTextures() {
  try {
    const paperUrl = buildCottonPaperTile(256);
    const tableUrl = buildStoneTableTile(256);
    const root = document.documentElement;
    root.style.setProperty('--paper-tex', `url("${paperUrl}")`);
    root.style.setProperty('--table-tex', `url("${tableUrl}")`);
  } catch {
    // Graceful fallback to solid warm tones
  }
}
