/* ================= Antigravity Luminous Particle Field (Pure #000000 Void) =================
 * Original 2-layer 60fps optical particle engine for the 6×6 Specimen Matrix:
 *   1. Wave-excited micro-particle lattice with traveling prismatic ripple crests + pointer wake
 *   2. Weightless upward-drifting glowing motes with pre-baked additive optical bloom sprites
 */

/* Refined Optical Silver / Sapphire / Tungsten spectrum (zero gamer-RGB neon) */
const SPECTRUM = [
  [214, 228, 245], // Optical Platinum Silver
  [125, 186, 255], // Zeiss Ice Sapphire
  [184, 198, 224], // Cool Brushed Titanium
  [244, 210, 168], // Warm Tungsten Filament Glint
  [148, 163, 208], // Slate Optical Quartz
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

function createGlowSprite(r, g, b, size = 64) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
  grad.addColorStop(0.16, `rgba(${r}, ${g}, ${b}, 0.85)`);
  grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, 0.24)`);
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return c;
}

export function mountWallParticles(canvas, hostEl) {
  if (!canvas) return { pulseAt: () => {}, destroy: () => {} };
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return { pulseAt: () => {}, destroy: () => {} };

  // Pre-bake additive glow sprites across the prism palette for zero-jank 60fps rendering
  const SPRITE_COUNT = 10;
  const sprites = [];
  for (let i = 0; i < SPRITE_COUNT; i++) {
    const [r, g, b] = sampleSpectrum(i / SPRITE_COUNT);
    sprites.push(createGlowSprite(r, g, b, 64));
  }
  const whiteSprite = createGlowSprite(215, 232, 255, 48);

  let width = 1440;
  let height = 900;
  let dpr = 1;
  let rafId = 0;
  let destroyed = false;
  let startMs = performance.now();
  let lastMs = startMs;

  // Structured optical micro-lattice points
  let lattice = [];
  const LATTICE_PITCH = 28;

  // Free-floating antigravity glowing motes
  let motes = [];

  // Active expanding optical ripple waves { x, y, birth, speed, maxR, hue, strength }
  const ripples = [];

  const pointer = { x: -9999, y: -9999, active: false, lastRippleAt: 0 };

  function seedFields() {
    lattice = [];
    const cols = Math.ceil(width / LATTICE_PITCH) + 1;
    const rows = Math.ceil(height / LATTICE_PITCH) + 1;
    const ox = (width - (cols - 1) * LATTICE_PITCH) * 0.5;
    const oy = (height - (rows - 1) * LATTICE_PITCH) * 0.5;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = ox + c * LATTICE_PITCH;
        const y = oy + r * LATTICE_PITCH;
        const seed = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
        const rand = seed - Math.floor(seed);
        lattice.push({
          x,
          y,
          phase: rand * Math.PI * 2,
          hueBias: (c / Math.max(1, cols)) * 0.55 + (r / Math.max(1, rows)) * 0.35 + rand * 0.15,
        });
      }
    }

    const moteCount = Math.max(115, Math.min(200, Math.round((width * height) / 8600)));
    motes = [];
    for (let i = 0; i < moteCount; i++) {
      const tier = i % 11 === 0 ? 2 : i % 3 === 0 ? 1 : 0; // 0: dust, 1: glowing ember, 2: hero star glint
      motes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * (tier === 2 ? 10 : 7),
        vy: -(8 + Math.random() * (tier === 2 ? 18 : 14)), // Antigravity upward drift
        size: tier === 2 ? 2.1 + Math.random() * 1.1 : tier === 1 ? 1.3 + Math.random() * 0.9 : 0.75 + Math.random() * 0.55,
        glow: tier === 2 ? 26 + Math.random() * 14 : tier === 1 ? 14 + Math.random() * 10 : 7 + Math.random() * 5,
        spriteIdx: Math.floor(Math.random() * SPRITE_COUNT),
        phase: Math.random() * Math.PI * 2,
        twinkleSpd: 1.4 + Math.random() * 2.4,
        swayAmp: 6 + Math.random() * 14,
        tier,
      });
    }
  }

  function resize() {
    const rect = hostEl ? hostEl.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
    width = Math.max(320, Math.round(rect.width || window.innerWidth));
    height = Math.max(240, Math.round(rect.height || window.innerHeight));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    seedFields();
  }

  function addRipple(x, y, { hue = Math.random(), strength = 1.0, speed = 260, maxR = Math.hypot(width, height) * 0.62 } = {}) {
    ripples.push({
      x,
      y,
      birth: (performance.now() - startMs) * 0.001,
      speed,
      maxR,
      hue,
      strength,
    });
    if (ripples.length > 9) ripples.shift();
  }

  function onPointerMove(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    pointer.active = true;
    const now = performance.now();
    if (now - pointer.lastRippleAt > 260) {
      pointer.lastRippleAt = now;
      addRipple(pointer.x, pointer.y, {
        hue: ((pointer.x / Math.max(1, width)) * 0.7 + (now * 0.0001)) % 1,
        strength: 0.92,
        speed: 310,
        maxR: 420,
      });
    }
  }

  function onPointerDown(e) {
    const rect = canvas.getBoundingClientRect();
    addRipple(e.clientX - rect.left, e.clientY - rect.top, {
      hue: ((e.clientX / Math.max(1, width)) * 0.8 + 0.15) % 1,
      strength: 1.25,
      speed: 340,
      maxR: 560,
    });
  }

  function onPointerLeave() {
    pointer.active = false;
  }

  let nextAutoPulse = 0;

  function render(nowMs) {
    if (destroyed) return;
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastMs) * 0.001));
    lastMs = nowMs;
    const t = (nowMs - startMs) * 0.001;

    // Autonomous ambient luminous waves sweeping across the pure black canvas
    if (t >= nextAutoPulse) {
      nextAutoPulse = t + 2.35;
      const edgeBias = Math.random();
      const rx = edgeBias < 0.5 ? width * (0.12 + Math.random() * 0.76) : (Math.random() < 0.5 ? width * 0.08 : width * 0.92);
      const ry = height * (0.14 + Math.random() * 0.72);
      addRipple(rx, ry, {
        hue: (t * 0.07 + Math.random() * 0.25) % 1,
        strength: 0.95,
        speed: 220 + Math.random() * 80,
        maxR: Math.hypot(width, height) * 0.58,
      });
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Pure pitch-black OLED void (#000000)
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    // Prune expired ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      if ((t - rp.birth) * rp.speed > rp.maxR + 140) ripples.splice(i, 1);
    }

    // 2. Additive luminous particle field
    ctx.globalCompositeOperation = 'lighter';

    // 2A. Optical Micro-Particle Lattice excited by traveling waves & ambient breathing
    const bandWidth = 96;
    for (let i = 0; i < lattice.length; i++) {
      const p = lattice[i];

      // Subtle organic traveling light breath across the entire black grid
      const waveA = Math.sin(p.x * 0.0055 - t * 0.95 + Math.cos(p.y * 0.0048 + t * 0.52) * 1.4);
      const waveB = Math.cos(p.y * 0.0062 + t * 0.68 - p.x * 0.003);
      const ambient = Math.max(0, (waveA * 0.55 + waveB * 0.45 + 0.35) * 0.5);

      let energy = ambient * 0.32;
      let hue = (p.hueBias + t * 0.045) % 1;
      let dx = 0;
      let dy = 0;

      // Active radial ripples
      for (let j = 0; j < ripples.length; j++) {
        const rp = ripples[j];
        const rx = p.x - rp.x;
        const ry = p.y - rp.y;
        const dist = Math.hypot(rx, ry);
        const radius = (t - rp.birth) * rp.speed;
        const delta = Math.abs(dist - radius);
        if (delta < bandWidth) {
          const life = Math.max(0, 1 - radius / rp.maxR);
          const crest = Math.cos((delta / bandWidth) * Math.PI * 0.5);
          const e = crest * crest * life * rp.strength;
          if (e > 0.01) {
            energy += e;
            hue = (rp.hue + (dist / 680) * 0.35) % 1;
            const push = e * 4.5;
            const inv = dist > 1 ? 1 / dist : 0;
            dx += rx * inv * push;
            dy += ry * inv * push;
          }
        }
      }

      // Gentle cursor magnetic bloom
      if (pointer.active) {
        const px = p.x - pointer.x;
        const py = p.y - pointer.y;
        const pd = Math.hypot(px, py);
        if (pd < 180) {
          const prox = (1 - pd / 180);
          energy += prox * prox * 0.85;
          const inv = pd > 1 ? 1 / pd : 0;
          dx += px * inv * prox * 5;
          dy += py * inv * prox * 5;
        }
      }

      const clamped = Math.min(1.4, energy);
      if (clamped < 0.06) continue;

      const drawX = p.x + dx;
      const drawY = p.y + dy;

      if (clamped > 0.36) {
        const spIdx = Math.floor((((hue % 1) + 1) % 1) * SPRITE_COUNT) % SPRITE_COUNT;
        const glowSize = 9 + clamped * 14;
        ctx.globalAlpha = Math.min(0.88, (clamped - 0.12) * 0.72);
        ctx.drawImage(sprites[spIdx], drawX - glowSize * 0.5, drawY - glowSize * 0.5, glowSize, glowSize);
      } else {
        const dotSize = 3.2 + clamped * 4.2;
        ctx.globalAlpha = 0.14 + clamped * 0.42;
        ctx.drawImage(whiteSprite, drawX - dotSize * 0.5, drawY - dotSize * 0.5, dotSize, dotSize);
      }
    }

    // 2B. Weightless Upward-Drifting Antigravity Glowing Motes
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      m.y += m.vy * dt;
      m.x += (m.vx + Math.sin(t * 0.75 + m.phase) * m.swayAmp * 0.25) * dt;

      // Soft cursor wake swirl
      if (pointer.active) {
        const mx = m.x - pointer.x;
        const my = m.y - pointer.y;
        const md = Math.hypot(mx, my);
        if (md > 1 && md < 160) {
          const f = (1 - md / 160) * 42 * dt;
          m.x += (mx / md) * f;
          m.y += (my / md) * f;
        }
      }

      // Wrap seamlessly around viewport edges
      if (m.y < -28) {
        m.y = height + 24;
        m.x = Math.random() * width;
      }
      if (m.x < -28) m.x = width + 24;
      if (m.x > width + 28) m.x = -24;

      const twinkle = 0.55 + 0.45 * Math.sin(t * m.twinkleSpd + m.phase);
      const glowDiameter = m.glow * (0.85 + 0.3 * twinkle);

      // Soft colored optical aura
      ctx.globalAlpha = (m.tier === 2 ? 0.92 : m.tier === 1 ? 0.74 : 0.46) * twinkle;
      ctx.drawImage(sprites[m.spriteIdx], m.x - glowDiameter * 0.5, m.y - glowDiameter * 0.5, glowDiameter, glowDiameter);

      // Crisp white-hot optical core
      const coreDiameter = m.size * 3.1;
      ctx.globalAlpha = Math.min(1, 0.72 + 0.28 * twinkle);
      ctx.drawImage(whiteSprite, m.x - coreDiameter * 0.5, m.y - coreDiameter * 0.5, coreDiameter, coreDiameter);

      // Delicate 4-point optical diffraction glint on hero motes
      if (m.tier === 2 && twinkle > 0.72) {
        const arm = (5 + m.size * 3.2) * twinkle;
        ctx.strokeStyle = `rgba(226, 240, 255, ${(twinkle - 0.65) * 1.45})`;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(m.x - arm, m.y);
        ctx.lineTo(m.x + arm, m.y);
        ctx.moveTo(m.x, m.y - arm);
        ctx.lineTo(m.x, m.y + arm);
        ctx.stroke();
      }
    }

    ctx.globalAlpha = 1;
    rafId = requestAnimationFrame(render);
  }

  resize();

  // Seed 2 initial luminous ripples immediately so even frame 1 has rich prismatic particle glow
  addRipple(width * 0.22, height * 0.32, { hue: 0.08, strength: 1.15, speed: 240, maxR: Math.hypot(width, height) * 0.6 });
  addRipple(width * 0.78, height * 0.68, { hue: 0.52, strength: 1.1, speed: 230, maxR: Math.hypot(width, height) * 0.6 });
  // Advance virtual start slightly so initial ripples are already mid-bloom on open
  startMs = performance.now() - 950;

  window.addEventListener('resize', resize);
  const target = hostEl || window;
  target.addEventListener('pointermove', onPointerMove, { passive: true });
  target.addEventListener('pointerdown', onPointerDown, { passive: true });
  target.addEventListener('pointerleave', onPointerLeave, { passive: true });

  rafId = requestAnimationFrame(render);

  return {
    pulseAt(clientX, clientY, hue = Math.random()) {
      const rect = canvas.getBoundingClientRect();
      addRipple(clientX - rect.left, clientY - rect.top, {
        hue,
        strength: 0.85,
        speed: 260,
        maxR: 460,
      });
    },
    destroy() {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      target.removeEventListener('pointermove', onPointerMove);
      target.removeEventListener('pointerdown', onPointerDown);
      target.removeEventListener('pointerleave', onPointerLeave);
    },
  };
}
