/* ================= Black Velvet Darkroom + 3-Layer Optical Depth-of-Field Engine =================
 * Ultra-lightweight 60fps transparent particle & flashlight layer over the CSS black velvet darkroom:
 *   1. Pre-baked darkroom film grain tile applied once to host background (--darkroom-grain)
 *   2. Zero per-frame createRadialGradient / full-frame blit: uses pre-baked glow & flashlight sprites
 *   3. Ultra-quiet micro-textured slate lattice revealed ONLY inside a soft flashlight cone around pointer
 *   4. True 3-layer optical depth-of-field particles with pointer parallax:
 *      - Far field: tiny soft dust motes drifting ultra-slowly (0.3× parallax)
 *      - Mid field: restrained luminous silver/sapphire/tungsten micro-sparks (1.0× parallax)
 *      - Foreground: 4 large deeply defocused lens bokeh orbs slowly crossing frame (2.2× parallax)
 */

const SPECTRUM = [
  [218, 228, 242], // Optical Platinum Silver
  [146, 190, 242], // Subtle Zeiss Ice Sapphire
  [192, 200, 214], // Cool Titanium Mist
  [242, 214, 178], // Rare Warm Tungsten Filament
];

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function sampleSpectrum(t) {
  const wrapped = ((t % 1) + 1) % 1;
  const scaled = wrapped * SPECTRUM.length;
  const i0 = Math.floor(scaled) % SPECTRUM.length;
  const i1 = (i0 + 1) % SPECTRUM.length;
  const f = scaled - Math.floor(scaled);
  const c0 = SPECTRUM[i0];
  const c1 = SPECTRUM[i1];
  return [
    Math.round(lerp(c0[0], c1[0], f)),
    Math.round(lerp(c0[1], c1[1], f)),
    Math.round(lerp(c0[2], c1[2], f)),
  ];
}

function createGlowSprite(r, g, b, size = 64, mode = 'spark') {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  if (mode === 'bokeh') {
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.42)`);
    grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, 0.22)`);
    grad.addColorStop(0.78, `rgba(${r}, ${g}, ${b}, 0.06)`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  } else if (mode === 'beam') {
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.14)`);
    grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, 0.05)`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  } else {
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
    grad.addColorStop(0.18, `rgba(${r}, ${g}, ${b}, 0.78)`);
    grad.addColorStop(0.48, `rgba(${r}, ${g}, ${b}, 0.18)`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return c;
}

let cachedDarkroomGrainUrl = null;
function getDarkroomGrainUrl() {
  if (cachedDarkroomGrainUrl) return cachedDarkroomGrainUrl;
  const size = 200;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  const data = img.data;
  let s = 1337;
  for (let i = 0; i < data.length; i += 4) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const v = (s >>> 24);
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 11; // Subtle anti-banding darkroom film grain
  }
  ctx.putImageData(img, 0, 0);
  cachedDarkroomGrainUrl = `url("${c.toDataURL('image/png')}")`;
  return cachedDarkroomGrainUrl;
}

export function mountWallParticles(canvas, hostEl) {
  if (!canvas) return { pulseAt: () => {}, destroy: () => {} };
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return { pulseAt: () => {}, destroy: () => {} };

  if (hostEl) {
    hostEl.style.setProperty('--darkroom-grain', getDarkroomGrainUrl());
  }

  const SPRITE_COUNT = 8;
  const midSprites = [];
  const bokehSprites = [];
  for (let i = 0; i < SPRITE_COUNT; i++) {
    const [r, g, b] = sampleSpectrum(i / SPRITE_COUNT);
    midSprites.push(createGlowSprite(r, g, b, 56, 'spark'));
    bokehSprites.push(createGlowSprite(r, g, b, 128, 'bokeh'));
  }
  const whiteCore = createGlowSprite(226, 234, 245, 40, 'spark');
  const beamSprite = createGlowSprite(186, 206, 236, 256, 'beam');

  let width = 1440;
  let height = 900;
  let dpr = 1;
  let rafId = 0;
  let destroyed = false;
  let startMs = performance.now();
  let lastMs = startMs;

  let lattice = [];
  const LATTICE_PITCH = 26;

  let farMotes = [];
  let midMotes = [];
  let foreBokeh = [];

  const pointer = {
    x: -9999,
    y: -9999,
    sx: 720,
    sy: 450,
    active: false,
    intensity: 0,
  };

  const focusPool = { x: 720, y: 260, tx: 720, ty: 260, active: false };

  function seedFields() {
    lattice = [];
    const cols = Math.ceil(width / LATTICE_PITCH) + 1;
    const rows = Math.ceil(height / LATTICE_PITCH) + 1;
    const ox = (width - (cols - 1) * LATTICE_PITCH) * 0.5;
    const oy = (height - (rows - 1) * LATTICE_PITCH) * 0.5;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        lattice.push({ x: ox + c * LATTICE_PITCH, y: oy + r * LATTICE_PITCH });
      }
    }

    farMotes = [];
    for (let i = 0; i < 56; i++) {
      farMotes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vy: -(2.2 + Math.random() * 4.2),
        vx: (Math.random() - 0.5) * 2.5,
        size: 3.2 + Math.random() * 2.8,
        alpha: 0.14 + Math.random() * 0.16,
        phase: Math.random() * Math.PI * 2,
      });
    }

    midMotes = [];
    for (let i = 0; i < 52; i++) {
      const hero = i % 6 === 0;
      midMotes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vy: -(6.5 + Math.random() * 9.5),
        vx: (Math.random() - 0.5) * 4.5,
        size: hero ? 1.85 + Math.random() * 0.75 : 1.05 + Math.random() * 0.65,
        glow: hero ? 22 + Math.random() * 10 : 11 + Math.random() * 7,
        spriteIdx: Math.floor(Math.random() * SPRITE_COUNT),
        phase: Math.random() * Math.PI * 2,
        twinkleSpd: 1.1 + Math.random() * 1.9,
        swayAmp: 5 + Math.random() * 9,
        hero,
      });
    }

    foreBokeh = [];
    const anchors = [
      [0.14, 0.24],
      [0.86, 0.28],
      [0.24, 0.78],
      [0.82, 0.76],
    ];
    for (let i = 0; i < 4; i++) {
      foreBokeh.push({
        x: width * anchors[i][0] + (Math.random() - 0.5) * 80,
        y: height * anchors[i][1] + (Math.random() - 0.5) * 60,
        vx: (Math.random() - 0.5) * 4.2,
        vy: -(3.2 + Math.random() * 3.8),
        diameter: 64 + Math.random() * 42,
        alpha: 0.065 + Math.random() * 0.04,
        spriteIdx: (i * 2) % SPRITE_COUNT,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  function resize() {
    const rect = hostEl ? hostEl.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
    width = Math.max(320, Math.round(rect.width || window.innerWidth));
    height = Math.max(240, Math.round(rect.height || window.innerHeight));
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    pointer.sx = width * 0.5;
    pointer.sy = height * 0.45;
    seedFields();
  }

  function onPointerMove(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    pointer.active = true;
  }

  function onPointerLeave() {
    pointer.active = false;
  }

  function render(nowMs) {
    if (destroyed) return;
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastMs) * 0.001));
    lastMs = nowMs;
    const t = (nowMs - startMs) * 0.001;

    if (pointer.active) {
      pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 8.5);
      pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 8.5);
      pointer.intensity += (1 - pointer.intensity) * Math.min(1, dt * 6);
    } else {
      pointer.intensity += (0 - pointer.intensity) * Math.min(1, dt * 2.5);
    }
    focusPool.x += (focusPool.tx - focusPool.x) * Math.min(1, dt * 2.4);
    focusPool.y += (focusPool.ty - focusPool.y) * Math.min(1, dt * 2.4);

    const normPx = (pointer.sx / Math.max(1, width) - 0.5) * 2;
    const normPy = (pointer.sy / Math.max(1, height) - 0.5) * 2;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'lighter';

    // 1. Pre-baked soft flashlight wash on the black velvet tabletop beneath the pointer
    if (pointer.intensity > 0.02) {
      const d = 520;
      ctx.globalAlpha = 0.72 * pointer.intensity;
      ctx.drawImage(beamSprite, pointer.sx - d * 0.5, pointer.sy - d * 0.5, d, d);
    }

    // 2. Micro-textured slate lattice revealed ONLY inside pointer flashlight or quiet card focus pool
    const flashR = 230;
    const poolR = 175;
    for (let i = 0; i < lattice.length; i++) {
      const p = lattice[i];
      let lum = 0;

      if (pointer.intensity > 0.02) {
        const pd = Math.hypot(p.x - pointer.sx, p.y - pointer.sy);
        if (pd < flashR) {
          const f = 1 - pd / flashR;
          lum += f * f * 0.58 * pointer.intensity;
        }
      }

      if (focusPool.active) {
        const fd = Math.hypot(p.x - focusPool.x, p.y - focusPool.y);
        if (fd < poolR) {
          const f = 1 - fd / poolR;
          lum += f * f * 0.22;
        }
      }

      if (lum < 0.015) continue;
      const sz = 2.6 + lum * 3.8;
      ctx.globalAlpha = Math.min(0.72, lum);
      ctx.drawImage(whiteCore, p.x - sz * 0.5, p.y - sz * 0.5, sz, sz);
    }

    // 3A. Far-Field Defocused Dust (0.3× parallax)
    const farOx = -normPx * 6;
    const farOy = -normPy * 5;
    for (let i = 0; i < farMotes.length; i++) {
      const m = farMotes[i];
      m.y += m.vy * dt;
      m.x += m.vx * dt;
      if (m.y < -16) { m.y = height + 14; m.x = Math.random() * width; }
      if (m.x < -16) m.x = width + 14;
      if (m.x > width + 16) m.x = -14;

      const breath = 0.72 + 0.28 * Math.sin(t * 0.8 + m.phase);
      ctx.globalAlpha = m.alpha * breath;
      ctx.drawImage(whiteCore, m.x + farOx - m.size * 0.5, m.y + farOy - m.size * 0.5, m.size, m.size);
    }

    // 3B. Mid-Field Optical Luminous Sparks (1.0× parallax)
    const midOx = -normPx * 18;
    const midOy = -normPy * 14;
    for (let i = 0; i < midMotes.length; i++) {
      const m = midMotes[i];
      m.y += m.vy * dt;
      m.x += (m.vx + Math.sin(t * 0.65 + m.phase) * m.swayAmp * 0.22) * dt;
      if (m.y < -28) { m.y = height + 24; m.x = Math.random() * width; }
      if (m.x < -28) m.x = width + 24;
      if (m.x > width + 28) m.x = -24;

      const dx = m.x + midOx;
      const dy = m.y + midOy;
      const twinkle = 0.58 + 0.42 * Math.sin(t * m.twinkleSpd + m.phase);
      const glowD = m.glow * (0.86 + 0.24 * twinkle);

      ctx.globalAlpha = (m.hero ? 0.8 : 0.54) * twinkle;
      ctx.drawImage(midSprites[m.spriteIdx], dx - glowD * 0.5, dy - glowD * 0.5, glowD, glowD);

      const coreD = m.size * 2.8;
      ctx.globalAlpha = Math.min(0.95, 0.64 + 0.3 * twinkle);
      ctx.drawImage(whiteCore, dx - coreD * 0.5, dy - coreD * 0.5, coreD, coreD);

      if (m.hero && twinkle > 0.74) {
        const arm = (4.5 + m.size * 2.6) * twinkle;
        ctx.strokeStyle = `rgba(226, 236, 248, ${(twinkle - 0.66) * 1.35})`;
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(dx - arm, dy);
        ctx.lineTo(dx + arm, dy);
        ctx.moveTo(dx, dy - arm);
        ctx.lineTo(dx, dy + arm);
        ctx.stroke();
      }
    }

    // 3C. Foreground Out-of-Focus Lens Bokeh Orbs (4 large soft discs, 2.2× parallax)
    const foreOx = -normPx * 38;
    const foreOy = -normPy * 28;
    for (let i = 0; i < foreBokeh.length; i++) {
      const b = foreBokeh[i];
      b.x += (b.vx + Math.cos(t * 0.3 + b.phase) * 2.2) * dt;
      b.y += b.vy * dt;
      if (b.y < -b.diameter) { b.y = height + b.diameter * 0.6; b.x = Math.random() * width; }
      if (b.x < -b.diameter) b.x = width + b.diameter * 0.6;
      if (b.x > width + b.diameter) b.x = -b.diameter * 0.6;

      const bx = b.x + foreOx;
      const by = b.y + foreOy;
      const pulse = 0.8 + 0.2 * Math.sin(t * 0.55 + b.phase);
      ctx.globalAlpha = b.alpha * pulse;
      ctx.drawImage(bokehSprites[b.spriteIdx], bx - b.diameter * 0.5, by - b.diameter * 0.5, b.diameter, b.diameter);
    }

    ctx.globalAlpha = 1;
    rafId = requestAnimationFrame(render);
  }

  resize();

  window.addEventListener('resize', resize);
  const target = hostEl || window;
  target.addEventListener('pointermove', onPointerMove, { passive: true });
  target.addEventListener('pointerleave', onPointerLeave, { passive: true });

  rafId = requestAnimationFrame(render);

  return {
    pulseAt(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      focusPool.tx = clientX - rect.left;
      focusPool.ty = clientY - rect.top;
      focusPool.active = true;
    },
    destroy() {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      target.removeEventListener('pointermove', onPointerMove);
      target.removeEventListener('pointerleave', onPointerLeave);
    },
  };
}
