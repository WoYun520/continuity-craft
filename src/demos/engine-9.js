import { easeApple, easeSpring, lerp, clamp, smoothstep, openHoldClose, attachStagePointer, STAGE_W, STAGE_H } from './math.js';

const DUR = 6.0;

function createGLProgram(gl, vsSrc, fsSrc) {
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return null;
    return s;
  };
  const vs = compile(gl.VERTEX_SHADER, vsSrc);
  const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return null;
  const p = gl.createProgram();
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
  return p;
}

const QUAD_VS = `#version 300 es
layout(location=0) in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const VOICE_ORB_FS = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform vec2 u_res;
uniform float u_t;
uniform float u_energy;
uniform vec2 u_pull;
uniform float u_flat;

float fbmClouds(vec2 p, float t) {
  float v = 0.0;
  v += 0.48 * sin(p.x * 4.4 + t * 1.65 + cos(p.y * 3.8 - t * 1.15));
  v += 0.30 * cos(p.y * 6.2 - t * 2.10 + sin(p.x * 5.4 + t * 1.35));
  v += 0.22 * sin((p.x - p.y) * 8.2 + t * 2.75);
  return v * 0.5 + 0.5;
}

void main() {
  vec2 uv = (v_uv - 0.5) * vec2(u_res.x / u_res.y, 1.0);
  vec3 bg = vec3(0.972, 0.975, 0.984);

  // Subtle ambient ground glow behind orb
  vec2 c = u_pull * 0.085;
  float r = 0.335 + 0.022 * u_energy;
  float dist = length(uv - c);

  if (u_flat > 0.5) {
    // Naive Default AI: flat dead stepped circle with zero fluid cloud or glow
    float rFlat = 0.31 + (u_energy > 0.55 ? 0.035 : 0.0);
    float aa = smoothstep(0.006, -0.006, length(uv) - rFlat);
    vec3 flatBlue = vec3(0.24, 0.52, 0.96);
    fragColor = vec4(mix(bg, flatBlue, aa), 1.0);
    return;
  }

  // Organic wobble along rim driven by voice energy
  float ang = atan(uv.y - c.y, uv.x - c.x);
  float wobble = (sin(ang * 3.0 + u_t * 2.8) * 0.008 + cos(ang * 5.0 - u_t * 2.1) * 0.005) * (0.4 + u_energy);
  float d = dist - (r + wobble);

  // Soft outer cerulean halo
  float halo = exp(-max(0.0, d) * 8.5) * (0.20 + 0.12 * u_energy);
  vec3 outCol = mix(bg, vec3(0.28, 0.62, 1.0), halo);

  if (d < 0.012) {
    vec2 local = (uv - c) / max(0.001, r);
    float z = sqrt(max(0.0, 1.0 - dot(local, local)));
    vec2 warped = local * (1.15 - 0.22 * z) + vec2(sin(u_t * 0.8), cos(u_t * 0.7)) * 0.14;

    float c1 = fbmClouds(warped * 1.25, u_t * (1.0 + 0.55 * u_energy));
    float c2 = fbmClouds(warped * 1.9 + vec2(1.4, -0.9), -u_t * 0.85);
    float cloud = smoothstep(0.18, 0.88, c1 * 0.64 + c2 * 0.36);

    vec3 deepIndigo = vec3(0.11, 0.31, 0.86);
    vec3 skyBlue    = vec3(0.22, 0.62, 1.00);
    vec3 cloudMist  = vec3(0.86, 0.95, 1.00);

    vec3 orb = mix(deepIndigo, skyBlue, smoothstep(-0.6, 0.7, local.y + 0.15));
    orb = mix(orb, cloudMist, cloud * (0.68 + 0.24 * u_energy));

    // Top-left studio glass specular highlight + Fresnel rim
    float spec = pow(max(0.0, dot(normalize(vec3(local, z)), normalize(vec3(-0.42, 0.52, 0.74)))), 14.0);
    float rim = pow(1.0 - z, 2.8);
    orb += vec3(0.95, 0.98, 1.0) * spec * 0.42;
    orb = mix(orb, vec3(0.72, 0.88, 1.0), rim * 0.38);

    float aa = smoothstep(0.008, -0.008, d);
    outCol = mix(outCol, orb, aa);
  }

  fragColor = vec4(outCol, 1.0);
}`;

export const DEMOS_9 = {
  // 9.1 OpenAI Voice Fluid Orb (WebGL2 GLSL ES 3.00)
  '9.1'(el) {
    el.innerHTML = `
      <div style="position:relative;width:560px;height:350px;display:flex;align-items:center;justify-content:center;background:#F8F9FB">
        <canvas class="d-orb-cvs" width="560" height="350" style="width:560px;height:350px;display:block"></canvas>
        <div class="d-orb-cap" style="position:absolute;bottom:24px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:8px;padding:5px 14px;border-radius:999px;background:rgba(255,255,255,0.88);border:1px solid rgba(13,13,15,0.08);font-size:12px;font-weight:500;color:#48484F;box-shadow:0 8px 20px -12px rgba(0,0,0,0.16)">
          <span class="d-orb-dot" style="width:7px;height:7px;border-radius:99px;background:#2563EB"></span>
          <span class="d-orb-lbl">Listening · Voice Fluid</span>
        </div>
      </div>`;

    const cvs = el.querySelector('.d-orb-cvs');
    const lbl = el.querySelector('.d-orb-lbl');
    const gl = cvs.getContext('webgl2', { antialias: true, alpha: false, premultipliedAlpha: false });
    const ptr = attachStagePointer(el);

    if (!gl) {
      const ctx = cvs.getContext('2d');
      return {
        tick(T, mode = 'after') {
          ctx.fillStyle = '#F8F9FB';
          ctx.fillRect(0, 0, STAGE_W, STAGE_H);
          const e = 0.5 + 0.5 * Math.sin(T * 3.2);
          const r = mode === 'before' ? (e > 0.5 ? 105 : 95) : (98 + e * 12);
          const g = ctx.createRadialGradient(260, 145, 16, 280, 175, r);
          g.addColorStop(0, '#D8F1FF');
          g.addColorStop(0.55, '#3B9EFF');
          g.addColorStop(1, '#2563EB');
          ctx.fillStyle = mode === 'before' ? '#3B82F6' : g;
          ctx.beginPath();
          ctx.arc(280, 168, r, 0, Math.PI * 2);
          ctx.fill();
        },
        destroy() { ptr.destroy(); },
      };
    }

    const prog = createGLProgram(gl, QUAD_VS, VOICE_ORB_FS);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'u_res');
    const uT = gl.getUniformLocation(prog, 'u_t');
    const uEnergy = gl.getUniformLocation(prog, 'u_energy');
    const uPull = gl.getUniformLocation(prog, 'u_pull');
    const uFlat = gl.getUniformLocation(prog, 'u_flat');

    return {
      tick(T, mode = 'after') {
        ptr.update();
        const t = T % DUR;
        const speechEnv = clamp(
          0.35 + 0.35 * Math.sin(t * 3.14) + 0.22 * Math.sin(t * 7.3) + 0.12 * Math.cos(t * 11.2),
          0.08,
          1.0
        );
        const px = ptr.active ? ptr.nx : Math.sin(t * 1.05) * 0.22;
        const py = ptr.active ? -ptr.ny : Math.cos(t * 0.9) * 0.16;

        gl.viewport(0, 0, STAGE_W, STAGE_H);
        gl.useProgram(prog);
        gl.uniform2f(uRes, STAGE_W, STAGE_H);
        gl.uniform1f(uT, T);
        gl.uniform1f(uEnergy, speechEnv);
        gl.uniform2f(uPull, px, py);
        gl.uniform1f(uFlat, mode === 'before' ? 1.0 : 0.0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        lbl.textContent = mode === 'before'
          ? 'Flat stepped circle'
          : (speechEnv > 0.62 ? 'Speaking · Harmonic fluid' : 'Listening · Voice Fluid');
      },
      destroy() {
        ptr.destroy();
        gl.deleteBuffer(vbo);
        gl.deleteProgram(prog);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      },
    };
  },

  // 9.2 Thinking Trace Seamless Fold (Warm Editorial Cream × Electric Indigo)
  '9.2'(el) {
    el.innerHTML = `
      <div style="width:560px;height:350px;background:linear-gradient(150deg in oklch,#F7F1E4 0%,#EDE9FE 100%);display:flex;align-items:center;justify-content:center">
      <div style="width:452px;padding:18px 20px;border-radius:22px;background:#FFFFFF;box-shadow:0 0 0 1px rgba(79,70,229,0.08),0 24px 52px -22px rgba(46,16,101,0.22);display:flex;flex-direction:column;gap:12px">
        <div class="d-th-hdr" style="display:flex;align-items:center;justify-content:space-between;padding:8px 12px;border-radius:12px;background:#F6F7FA;border:1px solid rgba(13,13,15,0.06)">
          <div style="display:flex;align-items:center;gap:8px;position:relative;overflow:hidden">
            <span class="d-th-dot" style="width:8px;height:8px;border-radius:99px;background:#4F46E5"></span>
            <span class="d-th-title" style="font-size:12.5px;font-weight:600;color:#18181B">Thinking for 2.4s</span>
            <span class="d-th-shimmer" style="position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.82),transparent);transform:translateX(-120%)"></span>
          </div>
          <span class="d-th-chev" style="font-size:12px;color:#71717A;transition:none;display:inline-block">▾</span>
        </div>

        <div class="d-th-body" style="overflow:hidden;border-left:2px solid rgba(79,70,229,0.22);margin-left:14px;padding-left:14px;display:flex;flex-direction:column;gap:7px">
          <div class="d-step" style="font-size:12px;color:#52525B">1. Inspect shared element bounds via FLIP matrix</div>
          <div class="d-step" style="font-size:12px;color:#52525B">2. Lock GPU-only transform &amp; opacity compositing</div>
          <div class="d-step" style="font-size:12px;color:#52525B">3. Verify 60fps interruptible spring settle</div>
        </div>

        <div class="d-ans" style="padding:2px 4px;display:flex;flex-direction:column;gap:5px">
          <div style="font-size:13.5px;font-weight:600;color:#0D0D0F">Motion Continuity Plan Ready</div>
          <div style="font-size:12.5px;line-height:1.5;color:#52525B">Replaced stepped layout jumps with a 460ms spring fold so the answer settles calmly in place.</div>
        </div>
      </div></div>`;

    const title = el.querySelector('.d-th-title');
    const shimmer = el.querySelector('.d-th-shimmer');
    const chev = el.querySelector('.d-th-chev');
    const body = el.querySelector('.d-th-body');
    const steps = [...el.querySelectorAll('.d-step')];
    const ans = el.querySelector('.d-ans');
    const dot = el.querySelector('.d-th-dot');

    return (T, mode = 'after') => {
      const t = T % DUR;
      // 0.0 -> 3.0s thinking open; 3.0 -> 5.4s folded summary + answer; 5.4 -> 6.0 reopen
      let openP;
      if (t < 0.45) openP = easeApple(t / 0.45);
      else if (t < 2.85) openP = 1;
      else if (t < 3.45) openP = 1 - easeApple((t - 2.85) / 0.6);
      else if (t < 5.35) openP = 0;
      else openP = easeApple((t - 5.35) / 0.65);

      const isThinking = t < 3.0;
      const elapsed = Math.min(2.4, t * 0.85).toFixed(1);
      title.textContent = isThinking ? `Thinking · ${elapsed}s` : 'Thought for 2.4s · 3 steps';
      dot.style.background = isThinking ? '#4F46E5' : '#10B981';

      const shimX = isThinking ? (((t * 1.4) % 1) * 240 - 110) : -140;
      shimmer.style.transform = `translateX(${shimX.toFixed(1)}%)`;
      shimmer.style.opacity = isThinking && mode !== 'before' ? '1' : '0';

      body.style.height = (openP * 76).toFixed(1) + 'px';
      body.style.opacity = clamp(openP * 1.25 - 0.1, 0, 1).toFixed(3);
      body.style.marginTop = (openP * -2).toFixed(1) + 'px';
      chev.style.transform = `rotate(${((1 - openP) * -90).toFixed(1)}deg)`;

      steps.forEach((s, i) => {
        const sp = clamp((t - (0.35 + i * 0.55)) / 0.4, 0, 1);
        const e = mode === 'before' ? (sp > 0.5 ? 1 : 0) : easeApple(sp);
        s.style.opacity = e.toFixed(3);
        s.style.transform = `translateY(${((1 - e) * 6).toFixed(1)}px)`;
      });

      const ansP = clamp((t - 2.95) / 0.48, 0, 1);
      const ae = mode === 'before' ? (ansP > 0.2 ? 1 : 0) : easeApple(ansP);
      ans.style.opacity = (0.2 + ae * 0.8).toFixed(3);
      ans.style.transform = `translateY(${((1 - ae) * 8).toFixed(1)}px)`;
    };
  },

  // 9.3 Artifact Canvas FLIP Split (Deep Midnight Navy × Vermilion-Sky Artifact)
  '9.3'(el) {
    el.innerHTML = `
      <div style="width:560px;height:350px;background:radial-gradient(circle at 80% 18%,#1E2B6B 0%,#0B1026 65%);display:flex;align-items:center;justify-content:center">
      <div style="position:relative;width:512px;height:296px;border-radius:22px;background:#FBF9F5;box-shadow:0 28px 60px -20px rgba(0,0,0,0.65);overflow:hidden">
        <!-- Left Chat Pane -->
        <div class="d-chat" style="position:absolute;top:0;left:0;bottom:0;padding:18px 18px;display:flex;flex-direction:column;gap:10px;border-right:1px solid transparent">
          <div style="font-size:11px;font-weight:600;color:#71717A;letter-spacing:0.02em">ASSISTANT</div>
          <div style="padding:9px 12px;border-radius:12px;background:#F4F5F8;font-size:12px;color:#27272A;line-height:1.45">
            Generated an interactive pricing shader component.
          </div>
          <div class="d-ghost-slot" style="height:88px;border-radius:12px;border:1px dashed rgba(79,70,229,0.22);background:rgba(79,70,229,0.03);display:flex;align-items:center;justify-content:center;font-size:11px;color:#6366F1;opacity:0">
            Open in Canvas →
          </div>
        </div>

        <!-- Shared-Element Artifact Card -> Full Right Split Canvas -->
        <div class="d-art" style="position:absolute;border-radius:14px;background:#0F1117;border:1px solid rgba(79,70,229,0.34);box-shadow:0 18px 40px -20px rgba(79,70,229,0.35);overflow:hidden;display:flex;flex-direction:column">
          <div style="height:32px;padding:0 12px;border-bottom:1px solid rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:space-between;background:rgba(255,255,255,0.03)">
            <span style="display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:600;color:#F4F4F6">
              <span style="width:7px;height:7px;border-radius:99px;background:#818CF8"></span>
              PricingCard.tsx
            </span>
            <span class="d-art-tabs" style="font-family:var(--font-mono);font-size:10px;color:#A1A1AA">Preview · Code</span>
          </div>
          <div style="flex:1;padding:12px 14px;display:flex;flex-direction:column;justify-content:space-between;gap:8px">
            <div style="height:48px;border-radius:10px;background:linear-gradient(135deg in oklch,#FF5A36,#4F46E5);display:flex;align-items:center;padding:0 12px;color:#FFF;font-size:12px;font-weight:600">
              Pro Workspace · $20/mo
            </div>
            <div class="d-art-extra" style="display:flex;flex-direction:column;gap:6px;opacity:0">
              <div style="height:8px;width:78%;border-radius:99px;background:rgba(255,255,255,0.14)"></div>
              <div style="height:8px;width:54%;border-radius:99px;background:rgba(255,255,255,0.09)"></div>
              <div style="margin-top:8px;padding:7px 10px;border-radius:8px;background:rgba(129,140,248,0.16);border:1px solid rgba(129,140,248,0.32);font-family:var(--font-mono);font-size:10.5px;color:#C7D2FE">
                export function CanvasPreview() ✓
              </div>
            </div>
          </div>
        </div>
      </div></div>`;

    const chat = el.querySelector('.d-chat');
    const ghost = el.querySelector('.d-ghost-slot');
    const art = el.querySelector('.d-art');
    const extra = el.querySelector('.d-art-extra');
    const tabs = el.querySelector('.d-art-tabs');

    return (T) => {
      const t = T % DUR;
      const p = openHoldClose(t, 0.85, 0.8, 3.7, 0.72);

      chat.style.width = lerp(512, 206, p).toFixed(1) + 'px';
      chat.style.borderRightColor = `rgba(13,13,15,${(p * 0.08).toFixed(3)})`;
      ghost.style.opacity = smoothstep(0.25, 0.75, p).toFixed(3);

      art.style.left = lerp(18, 220, p).toFixed(1) + 'px';
      art.style.top = lerp(110, 14, p).toFixed(1) + 'px';
      art.style.width = lerp(248, 278, p).toFixed(1) + 'px';
      art.style.height = lerp(102, 268, p).toFixed(1) + 'px';
      art.style.borderRadius = lerp(14, 16, p).toFixed(1) + 'px';

      const det = smoothstep(0.42, 0.92, p);
      extra.style.opacity = det.toFixed(3);
      extra.style.transform = `translateY(${((1 - det) * 10).toFixed(1)}px)`;
      tabs.style.opacity = det.toFixed(3);
    };
  },

  // 9.4 Cursor Inline Diff Stream (Interactive: click Accept)
  '9.4'(el) {
    el.innerHTML = `
      <div style="width:492px;border-radius:18px;background:#111218;border:1px solid rgba(255,255,255,0.11);box-shadow:0 24px 54px -22px rgba(0,0,0,0.75);overflow:hidden;font-family:var(--font-mono);font-size:11.8px;line-height:1.7">
        <div style="height:34px;padding:0 14px;border-bottom:1px solid rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:space-between;background:rgba(255,255,255,0.025)">
          <span style="color:#E4E4E7;font-size:11.5px;font-weight:600">motion-engine.ts</span>
          <button class="d-accept-btn" data-interactive="true" type="button" style="height:22px;padding:0 10px;border-radius:999px;border:1px solid rgba(16,185,129,0.45);background:rgba(16,185,129,0.16);color:#6EE7B7;font-family:inherit;font-size:10.5px;font-weight:600;cursor:pointer">
            Accept ⌘⏎
          </button>
        </div>
        <div style="padding:12px 0">
          <div style="padding:1px 16px;color:#71717A"> 12   export function settleCard(el: HTMLElement) {</div>
          <div class="d-del" style="padding:1px 16px;background:rgba(239,68,68,0.15);color:#FCA5A5;border-left:2px solid #EF4444;overflow:hidden"> 13 -   el.style.transition = 'all 0.3s linear';</div>
          <div class="d-add1" style="padding:1px 16px;background:rgba(16,185,129,0.15);color:#6EE7B7;border-left:2px solid #10B981"> 13 +   const dx = from.left - to.left;</div>
          <div class="d-add2" style="padding:1px 16px;background:rgba(16,185,129,0.15);color:#6EE7B7;border-left:2px solid #10B981"> 14 +   el.animate([{ transform: \`translateX(\${dx}px)\` },</div>
          <div class="d-add3" style="padding:1px 16px;background:rgba(16,185,129,0.15);color:#6EE7B7;border-left:2px solid #10B981"> 15 +     { transform: 'none' }], { easing: EASE_APPLE });</div>
          <div style="padding:1px 16px;color:#71717A"> 16   }</div>
        </div>
      </div>`;

    const del = el.querySelector('.d-del');
    const adds = [el.querySelector('.d-add1'), el.querySelector('.d-add2'), el.querySelector('.d-add3')];
    const btn = el.querySelector('.d-accept-btn');
    let manualAccepted = false;
    let manualAt = 0;

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      manualAccepted = !manualAccepted;
      manualAt = performance.now();
    });

    return (T, mode = 'after') => {
      const t = T % DUR;
      // 0.4 -> 2.1s stream in; 2.8 -> 4.8s accepted state
      const autoAccept = openHoldClose(t, 2.8, 0.55, 5.1, 0.45);
      const acceptP = manualAccepted ? Math.min(1, (performance.now() - manualAt) / 380) : autoAccept;

      adds.forEach((line, i) => {
        const s = clamp((t - (0.35 + i * 0.38)) / 0.52, 0, 1);
        const sweep = mode === 'before' ? (s > 0.2 ? 1 : 0) : easeApple(s);
        line.style.clipPath = `inset(0 ${((1 - sweep) * 100).toFixed(1)}% 0 0)`;
        const bgA = lerp(0.16, 0.0, acceptP);
        const borderA = lerp(1.0, 0.0, acceptP);
        line.style.background = `rgba(16,185,129,${bgA.toFixed(3)})`;
        line.style.borderLeftColor = `rgba(16,185,129,${borderA.toFixed(3)})`;
        line.style.color = acceptP > 0.5 ? '#E4E4E7' : '#6EE7B7';
      });

      del.style.maxHeight = lerp(24, 0, acceptP).toFixed(1) + 'px';
      del.style.opacity = clamp(1 - acceptP * 1.45, 0, 1).toFixed(3);
      del.style.paddingTop = lerp(1, 0, acceptP).toFixed(1) + 'px';
      del.style.paddingBottom = lerp(1, 0, acceptP).toFixed(1) + 'px';

      btn.textContent = acceptP > 0.5 ? 'Applied ✓' : 'Accept ⌘⏎';
      btn.style.background = acceptP > 0.5 ? 'rgba(16,185,129,0.28)' : 'rgba(16,185,129,0.14)';
    };
  },

  // 9.5 Multi-Agent Swarm Topology
  '9.5'(el) {
    const uid = 'sw-' + Math.random().toString(36).slice(2, 7);
    const workers = [
      { name: 'Research', y: 66, col: '#38BDF8' },
      { name: 'Design', y: 150, col: '#A78BFA' },
      { name: 'Verify', y: 234, col: '#34D399' },
    ];
    const R = 13;
    const C = (2 * Math.PI * R).toFixed(1);

    el.innerHTML = `
      <div style="position:relative;width:524px;height:300px">
        <svg width="524" height="300" viewBox="0 0 524 300" style="position:absolute;inset:0;overflow:visible">
          <defs>
            <linearGradient id="${uid}-in" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#818CF8"/>
              <stop offset="100%" stop-color="#38BDF8"/>
            </linearGradient>
            <linearGradient id="${uid}-out" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#A78BFA"/>
              <stop offset="100%" stop-color="#34D399"/>
            </linearGradient>
          </defs>
          ${workers.map((w, i) => `
            <path d="M 118 150 C 168 150, 168 ${w.y}, 212 ${w.y}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2"/>
            <path d="M 322 ${w.y} C 368 ${w.y}, 368 150, 412 150" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2"/>
            <circle class="d-pkt-in-${i}" r="4" fill="${w.col}"/>
            <circle class="d-pkt-out-${i}" r="4" fill="#34D399"/>
          `).join('')}
        </svg>

        <!-- Coordinator Node -->
        <div style="position:absolute;left:16px;top:120px;width:104px;height:60px;border-radius:16px;background:#161822;border:1px solid rgba(129,140,248,0.45);display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 12px 30px -14px rgba(99,102,241,0.5)">
          <div style="font-size:9.5px;font-family:var(--font-mono);color:#A5B4FC">COORD</div>
          <div style="font-size:12.5px;font-weight:600;color:#FFF">Planner</div>
        </div>

        <!-- 3 Parallel Specialist Workers -->
        ${workers.map((w, i) => `
          <div style="position:absolute;left:212px;top:${w.y - 26}px;width:112px;height:52px;border-radius:14px;background:#161822;border:1px solid rgba(255,255,255,0.13);padding:0 10px;display:flex;align-items:center;gap:9px">
            <svg width="32" height="32" viewBox="0 0 32 32" style="flex-shrink:0;transform:rotate(-90deg)">
              <circle cx="16" cy="16" r="${R}" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="2.5"/>
              <circle class="d-ring-${i}" cx="16" cy="16" r="${R}" fill="none" stroke="${w.col}" stroke-width="2.5" stroke-dasharray="${C}" stroke-dashoffset="${C}" stroke-linecap="round"/>
            </svg>
            <div>
              <div style="font-size:11.5px;font-weight:600;color:#F4F4F6">${w.name}</div>
              <div class="d-wstat-${i}" style="font-size:9.5px;font-family:var(--font-mono);color:#9CA3AF">idle</div>
            </div>
          </div>
        `).join('')}

        <!-- Shipped Output Node -->
        <div class="d-ship" style="position:absolute;left:412px;top:120px;width:98px;height:60px;border-radius:16px;background:#161822;border:1px solid rgba(255,255,255,0.14);display:flex;flex-direction:column;align-items:center;justify-content:center">
          <div style="font-size:9.5px;font-family:var(--font-mono);color:#6EE7B7">OUTPUT</div>
          <div class="d-ship-lbl" style="font-size:12.5px;font-weight:600;color:#FFF">Waiting</div>
        </div>
      </div>`;

    const cubicPt = (u, x0, y0, cx1, cy1, cx2, cy2, x1, y1) => {
      const m = 1 - u;
      return [
        m*m*m*x0 + 3*m*m*u*cx1 + 3*m*u*u*cx2 + u*u*u*x1,
        m*m*m*y0 + 3*m*m*u*cy1 + 3*m*u*u*cy2 + u*u*u*y1,
      ];
    };

    const ship = el.querySelector('.d-ship');
    const shipLbl = el.querySelector('.d-ship-lbl');
    const circum = Number(C);

    return (T, mode = 'after') => {
      const t = T % DUR;
      workers.forEach((w, i) => {
        const pktIn = el.querySelector(`.d-pkt-in-${i}`);
        const pktOut = el.querySelector(`.d-pkt-out-${i}`);
        const ring = el.querySelector(`.d-ring-${i}`);
        const stat = el.querySelector(`.d-wstat-${i}`);

        const uIn = clamp((t - (0.2 + i * 0.16)) / 0.85, 0, 1);
        const [ix, iy] = cubicPt(mode === 'before' ? (uIn > 0.5 ? 1 : 0) : easeApple(uIn), 118, 150, 168, 150, 168, w.y, 212, w.y);
        pktIn.setAttribute('cx', ix);
        pktIn.setAttribute('cy', iy);
        pktIn.setAttribute('opacity', uIn > 0 && uIn < 1 ? Math.sin(uIn * Math.PI).toFixed(2) : '0');

        const prog = clamp((t - (1.05 + i * 0.18)) / 1.55, 0, 1);
        const pe = mode === 'before' ? (prog > 0.5 ? 1 : 0) : easeApple(prog);
        ring.style.strokeDashoffset = (circum * (1 - pe)).toFixed(1);
        stat.textContent = prog <= 0 ? 'queued' : (prog < 1 ? `${Math.round(pe * 100)}%` : 'done ✓');
        stat.style.color = prog >= 1 ? '#34D399' : '#9CA3AF';

        const uOut = clamp((t - (2.8 + i * 0.14)) / 0.9, 0, 1);
        const [ox, oy] = cubicPt(mode === 'before' ? (uOut > 0.5 ? 1 : 0) : easeApple(uOut), 322, w.y, 368, w.y, 368, 150, 412, 150);
        pktOut.setAttribute('cx', ox);
        pktOut.setAttribute('cy', oy);
        pktOut.setAttribute('opacity', uOut > 0 && uOut < 1 ? Math.sin(uOut * Math.PI).toFixed(2) : '0');
      });

      const done = t >= 3.85 && t < 5.75;
      ship.style.borderColor = done ? 'rgba(52,211,153,0.72)' : 'rgba(255,255,255,0.14)';
      ship.style.boxShadow = done ? '0 0 28px -8px rgba(52,211,153,0.55)' : 'none';
      shipLbl.textContent = done ? 'Shipped ✓' : (t > 1.2 ? 'Running…' : 'Waiting');
    };
  },

  // 9.6 Generative UI Tool-Call Morph (Sunlit Mediterranean Sky × Apricot in OKLCH)
  '9.6'(el) {
    el.innerHTML = `
      <div style="width:560px;height:350px;background:linear-gradient(135deg in oklch,#1D4ED8 0%,#38BDF8 48%,#FB923C 100%);display:flex;align-items:center;justify-content:center">
      <div class="d-gen-box" style="position:relative;overflow:hidden;background:rgba(255,255,255,0.92);backdrop-filter:blur(16px);box-shadow:inset 0 1px 0 rgba(255,255,255,0.95),0 26px 56px -18px rgba(15,23,42,0.42)">
        <!-- Compact Tool-Call Pill -->
        <div class="d-tool-pill" style="position:absolute;inset:0;padding:0 16px;display:flex;align-items:center;gap:9px;font-family:var(--font-mono);font-size:12px;color:#1D4ED8;font-weight:600;white-space:nowrap">
          <span style="width:8px;height:8px;border-radius:99px;background:#1D4ED8"></span>
          <span>get_weather("Tokyo")</span>
        </div>

        <!-- Expanded Generative UI Live Widget -->
        <div class="d-gen-widget" style="position:absolute;inset:0;padding:18px 20px;display:flex;flex-direction:column;justify-content:space-between;background:linear-gradient(145deg in oklch,#FFFFFF 0%,#EFF6FF 62%,#FFF7ED 100%)">
          <div style="display:flex;justify-content:space-between;align-items:flex-start">
            <div>
              <div style="font-size:11px;font-family:var(--font-mono);color:#1D4ED8;font-weight:600">TOKYO · LIVE WIDGET</div>
              <div style="font-size:34px;font-weight:600;letter-spacing:-0.04em;color:#0D0D0F;line-height:1.1;margin-top:2px">21°C</div>
            </div>
            <div style="width:42px;height:42px;border-radius:999px;background:radial-gradient(circle at 34% 32%,#FDE047,#F97316 72%);box-shadow:0 10px 24px rgba(249,115,22,0.42)"></div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">
            ${[['14:00','21°'],['16:00','20°'],['18:00','18°'],['20:00','16°']].map(([hr,tp]) => `
              <div style="padding:7px 8px;border-radius:10px;background:rgba(255,255,255,0.88);box-shadow:0 2px 8px -4px rgba(15,23,42,0.12);text-align:center">
                <div style="font-size:10px;color:#71717A;font-family:var(--font-mono)">${hr}</div>
                <div style="font-size:13px;font-weight:600;color:#0D0D0F;margin-top:2px">${tp}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div></div>`;

    const box = el.querySelector('.d-gen-box');
    const pill = el.querySelector('.d-tool-pill');
    const widget = el.querySelector('.d-gen-widget');

    return (T, mode = 'after') => {
      const t = T % DUR;
      let p = 0;
      if (t >= 0.85 && t < 1.65) p = mode === 'before' ? 1 : easeSpring((t - 0.85) / 0.8);
      else if (t >= 1.65 && t < 3.75) p = 1;
      else if (t >= 3.75 && t < 4.5) p = mode === 'before' ? 0 : 1 - easeApple((t - 3.75) / 0.75);

      const pc = clamp(p, 0, 1.12);
      box.style.width = lerp(228, 396, pc).toFixed(1) + 'px';
      box.style.height = lerp(44, 184, pc).toFixed(1) + 'px';
      box.style.borderRadius = lerp(999, 22, clamp(p, 0, 1)).toFixed(1) + 'px';

      pill.style.opacity = clamp(1 - p * 3.2, 0, 1).toFixed(3);
      const wOp = smoothstep(0.42, 0.9, p);
      widget.style.opacity = wOp.toFixed(3);
      widget.style.transform = `translateY(${((1 - wOp) * 10).toFixed(1)}px)`;
    };
  },
};
