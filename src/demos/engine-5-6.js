import { easeApple, easeSpring, lerp, clamp, smoothstep, openHoldClose, attachStagePointer, STAGE_W, STAGE_H, MAC_CURSOR_DARK, MAC_CURSOR_WHITE } from './math.js';

const DUR = 6.0;

function createGLProgram(gl, vsSrc, fsSrc) {
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn('Shader error:', gl.getShaderInfoLog(s));
      return null;
    }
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

function drawLiquidGlassBackdrop(ctx, w, h) {
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#F5F4F0');
  grad.addColorStop(0.55, '#ECEAE4');
  grad.addColorStop(1, '#E3E6EE');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(13,13,15,0.06)';
  ctx.lineWidth = 1;
  for (let x = 40; x < w; x += 40) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = 35; y < h; y += 35) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  // Lush aurora ribbons behind typography for vivid optical refraction
  const orb1 = ctx.createRadialGradient(w * 0.28, h * 0.36, 10, w * 0.28, h * 0.36, 155);
  orb1.addColorStop(0, 'rgba(59,158,255,0.52)');
  orb1.addColorStop(0.6, 'rgba(14,165,233,0.16)');
  orb1.addColorStop(1, 'rgba(59,158,255,0)');
  ctx.fillStyle = orb1;
  ctx.fillRect(0, 0, w, h);

  const orb2 = ctx.createRadialGradient(w * 0.72, h * 0.62, 10, w * 0.72, h * 0.62, 145);
  orb2.addColorStop(0, 'rgba(249,115,22,0.42)');
  orb2.addColorStop(0.6, 'rgba(244,63,94,0.15)');
  orb2.addColorStop(1, 'rgba(249,115,22,0)');
  ctx.fillStyle = orb2;
  ctx.fillRect(0, 0, w, h);

  // Crisp Swiss editorial typography
  ctx.fillStyle = '#0D0D0F';
  ctx.font = '600 13px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('OPTICAL STUDY 05.1', 42, 62);

  ctx.font = '700 66px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('Refraction', 38, 178);
  ctx.fillStyle = 'rgba(13,13,15,0.55)';
  ctx.font = '500 22px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('Convex SDF · RGB Dispersion · Fresnel', 42, 224);

  // Color calibration bars at bottom
  const cols = ['#0D0D0F', '#3B9EFF', '#10B981', '#F59E0B', '#EF4444'];
  cols.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.roundRect(42 + i * 54, 266, 42, 14, 7);
    ctx.fill();
  });
}

function drawFlutedPoster(ctx, w, h) {
  ctx.fillStyle = '#0A0A0D';
  ctx.fillRect(0, 0, w, h);

  // Warm museum spotlight circle
  const sp = ctx.createRadialGradient(w * 0.5, h * 0.46, 12, w * 0.5, h * 0.46, 210);
  sp.addColorStop(0, '#FF6B4A');
  sp.addColorStop(0.42, '#3B9EFF');
  sp.addColorStop(0.76, '#141724');
  sp.addColorStop(1, '#0A0A0D');
  ctx.fillStyle = sp;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.48, 130, 0, Math.PI * 2);
  ctx.fill();

  // Sharp editorial Swiss typography
  ctx.fillStyle = '#FAFAF8';
  ctx.textAlign = 'center';
  ctx.font = '700 68px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('FLUTED', w * 0.5, h * 0.55);
  ctx.fillStyle = 'rgba(250,250,248,0.68)';
  ctx.font = '500 15px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('ARCHITECTURAL RIBBED GLASS CURTAIN', w * 0.5, h * 0.67);
}

export const DEMOS_5_6 = {
  // 5.1 WebGL2 Liquid Glass Lens
  '5.1'(el) {
    const cvs = document.createElement('canvas');
    cvs.width = STAGE_W;
    cvs.height = STAGE_H;
    cvs.style.cssText = 'width:560px;height:350px;display:block;';
    el.appendChild(cvs);

    const bg = document.createElement('canvas');
    bg.width = STAGE_W;
    bg.height = STAGE_H;
    drawLiquidGlassBackdrop(bg.getContext('2d'), STAGE_W, STAGE_H);

    const gl = cvs.getContext('webgl2', { antialias: true, alpha: false, premultipliedAlpha: false });
    if (!gl) {
      const ctx = cvs.getContext('2d');
      return (T) => {
        ctx.drawImage(bg, 0, 0);
        const t = T % DUR;
        const x = 140 + 280 * (0.5 + 0.5 * Math.sin(t * Math.PI * 2 / DUR));
        ctx.save();
        ctx.beginPath(); ctx.roundRect(x - 85, 118, 170, 114, 57);
        ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
      };
    }

    const FS = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_tex;
uniform vec2 u_res;
uniform vec2 u_center;
uniform vec2 u_half;
uniform float u_rad;
uniform float u_flat;

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 px = v_uv * u_res;
  vec2 uv = vec2(v_uv.x, 1.0 - v_uv.y);
  vec2 p = px - u_center;
  float d = sdRoundBox(p, u_half, u_rad);

  // Ambient drop shadow beneath glass lens
  float dSh = sdRoundBox(p - vec2(0.0, 12.0), u_half * 0.98, u_rad);
  float sh = smoothstep(32.0, -4.0, dSh) * 0.16;
  vec3 baseCol = texture(u_tex, uv).rgb * (1.0 - sh);

  if (d > 1.5) {
    fragColor = vec4(baseCol, 1.0);
    return;
  }

  if (u_flat > 0.5) {
    // Naive Default AI mode: flat frosted white overlay, zero refraction or RGB dispersion
    vec3 flatCol = mix(texture(u_tex, uv).rgb, vec3(0.98), 0.52);
    float aaF = smoothstep(1.2, -0.8, d);
    fragColor = vec4(mix(baseCol, flatCol, aaF), 1.0);
    return;
  }

  // Analytical SDF gradient for convex glass bevel normal
  vec2 e = vec2(1.2, 0.0);
  vec2 grad = normalize(vec2(
    sdRoundBox(p + e.xy, u_half, u_rad) - sdRoundBox(p - e.xy, u_half, u_rad),
    sdRoundBox(p + e.yx, u_half, u_rad) - sdRoundBox(p - e.yx, u_half, u_rad)
  ) + 1e-5);

  float edge = clamp(1.0 + d / 32.0, 0.0, 1.0);
  float bend = pow(edge, 2.4) * 26.0;
  vec2 refractPx = -grad * bend;

  // RGB chromatic dispersion at the lens bezel
  vec2 uvR = clamp((px + refractPx * 1.14) / u_res, 0.002, 0.998);
  vec2 uvG = clamp((px + refractPx * 1.00) / u_res, 0.002, 0.998);
  vec2 uvB = clamp((px + refractPx * 0.86) / u_res, 0.002, 0.998);
  uvR.y = 1.0 - uvR.y; uvG.y = 1.0 - uvG.y; uvB.y = 1.0 - uvB.y;

  // Subtle frosted sampling in interior
  vec3 col;
  col.r = texture(u_tex, uvR).r;
  col.g = texture(u_tex, uvG).g;
  col.b = texture(u_tex, uvB).b;

  // Subtle internal brighten + top-left directional Fresnel rim
  float fresnel = pow(edge, 3.8);
  float rimLight = clamp(dot(grad, normalize(vec2(-0.65, -0.76))) * 0.5 + 0.5, 0.0, 1.0);
  col = mix(col, vec3(1.0), 0.11 + fresnel * (0.28 + 0.42 * rimLight));

  // Crisp inner hairline rim
  float ring = smoothstep(2.6, 0.6, abs(d + 1.0));
  col = mix(col, vec3(1.0), ring * 0.72);

  float aa = smoothstep(1.2, -0.8, d);
  fragColor = vec4(mix(baseCol, col, aa), 1.0);
}`;

    const prog = createGLProgram(gl, QUAD_VS, FS);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bg);

    const uRes = gl.getUniformLocation(prog, 'u_res');
    const uCenter = gl.getUniformLocation(prog, 'u_center');
    const uHalf = gl.getUniformLocation(prog, 'u_half');
    const uRad = gl.getUniformLocation(prog, 'u_rad');
    const uFlat = gl.getUniformLocation(prog, 'u_flat');
    const ptr = attachStagePointer(el);

    return {
      tick(T, mode = 'after') {
        ptr.update();
        const t = T % DUR;
        const phase = (t / DUR) * Math.PI * 2;
        const cx = ptr.active ? clamp(ptr.sx, 96, STAGE_W - 96) : (STAGE_W * 0.5 + Math.sin(phase) * 142);
        const cy = ptr.active ? clamp(ptr.sy, 64, STAGE_H - 64) : (STAGE_H * 0.5 + Math.sin(phase * 2) * 34);
        const stretch = mode === 'before' ? 0 : (ptr.active ? clamp(Math.abs(ptr.vx) * 0.018, 0, 14) : Math.abs(Math.cos(phase)) * 12);

        gl.viewport(0, 0, STAGE_W, STAGE_H);
        gl.useProgram(prog);
        gl.uniform2f(uRes, STAGE_W, STAGE_H);
        gl.uniform2f(uCenter, cx, STAGE_H - cy);
        gl.uniform2f(uHalf, 96 + stretch, 58 - stretch * 0.25);
        gl.uniform1f(uRad, 56);
        gl.uniform1f(uFlat, mode === 'before' ? 1.0 : 0.0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      },
      destroy() {
        ptr.destroy();
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    };
  },

  // 5.2 Fluted Glass Curtain (WebGL2)
  '5.2'(el) {
    const cvs = document.createElement('canvas');
    cvs.width = STAGE_W;
    cvs.height = STAGE_H;
    cvs.style.cssText = 'width:560px;height:350px;display:block;';
    el.appendChild(cvs);

    const bg = document.createElement('canvas');
    bg.width = STAGE_W;
    bg.height = STAGE_H;
    drawFlutedPoster(bg.getContext('2d'), STAGE_W, STAGE_H);

    const gl = cvs.getContext('webgl2', { antialias: true, alpha: false });
    if (!gl) {
      const ctx = cvs.getContext('2d');
      return () => ctx.drawImage(bg, 0, 0);
    }

    const FS = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform sampler2D u_tex;
uniform float u_cut;
uniform float u_ribs;

void main() {
  vec2 uv = vec2(v_uv.x, 1.0 - v_uv.y);
  float mask = smoothstep(u_cut - 0.012, u_cut + 0.012, v_uv.x);
  vec3 clearCol = texture(u_tex, uv).rgb;

  if (u_ribs < 0.5) {
    // Naive Default AI mode: flat dimmed overlay with zero cylindrical glass refraction
    vec3 flatDim = mix(clearCol, vec3(0.05, 0.05, 0.07), 0.72);
    fragColor = vec4(mix(clearCol, flatDim, mask), 1.0);
    return;
  }

  float rib = fract(v_uv.x * u_ribs);
  float cyl = (rib - 0.5) * 2.0; // -1..1 across each vertical flute
  float shift = cyl * 0.024;
  float spec = pow(max(0.0, 1.0 - abs(cyl + 0.35)), 6.0) * 0.22;
  float groove = smoothstep(0.92, 1.0, abs(cyl)) * 0.28;

  vec2 uvR = vec2(clamp(uv.x + shift * 1.15, 0.002, 0.998), uv.y);
  vec2 uvG = vec2(clamp(uv.x + shift * 1.00, 0.002, 0.998), uv.y);
  vec2 uvB = vec2(clamp(uv.x + shift * 0.85, 0.002, 0.998), uv.y);

  vec3 glass;
  glass.r = texture(u_tex, uvR).r;
  glass.g = texture(u_tex, uvG).g;
  glass.b = texture(u_tex, uvB).b;
  glass = glass * (1.0 - groove) + vec3(spec) + vec3(0.03, 0.035, 0.045);

  // Bright edge line of glass pane
  float edgeLine = smoothstep(0.006, 0.0, abs(v_uv.x - u_cut)) * 0.7;
  vec3 outCol = mix(clearCol, glass, mask) + vec3(edgeLine);
  fragColor = vec4(outCol, 1.0);
}`;

    const prog = createGLProgram(gl, QUAD_VS, FS);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bg);

    const uCut = gl.getUniformLocation(prog, 'u_cut');
    const uRibs = gl.getUniformLocation(prog, 'u_ribs');
    const ptr = attachStagePointer(el);

    return {
      tick(T, mode = 'after') {
        ptr.update();
        const t = T % DUR;
        const p = openHoldClose(t, 0.45, 1.45, 3.25, 1.45);
        const cut = ptr.active ? clamp(ptr.ux, 0.08, 0.92) : lerp(0.86, 0.14, p);
        gl.viewport(0, 0, STAGE_W, STAGE_H);
        gl.useProgram(prog);
        gl.uniform1f(uCut, cut);
        gl.uniform1f(uRibs, mode === 'before' ? 0.0 : 22.0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      },
      destroy() {
        ptr.destroy();
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    };
  },

  // 5.3 Node-Graph Elastic Wire
  '5.3'(el) {
    const uid = 'ng-' + Math.random().toString(36).slice(2, 7);
    el.innerHTML = `
      <div style="position:relative;width:520px;height:300px">
        <svg width="520" height="300" viewBox="0 0 520 300" style="position:absolute;inset:0;overflow:visible">
          <defs>
            <linearGradient id="${uid}" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#3B9EFF"/>
              <stop offset="100%" stop-color="#10B981"/>
            </linearGradient>
          </defs>
          <path class="d-wire-bg" d="" fill="none" stroke="rgba(13,13,15,0.12)" stroke-width="4" stroke-linecap="round"/>
          <path class="d-wire" d="" fill="none" stroke="url(#${uid})" stroke-width="2.6" stroke-linecap="round"/>
          <circle class="d-pulse1" r="4.5" fill="#3B9EFF"/>
          <circle class="d-pulse2" r="3.5" fill="#10B981"/>
        </svg>
        <div class="d-n1" style="position:absolute;width:154px;padding:12px 14px;border-radius:16px;background:#FFFFFF;border:1px solid rgba(13,13,15,.11);box-shadow:0 12px 26px -14px rgba(0,0,0,.18)">
          <div style="font-size:10px;font-weight:600;color:#3B9EFF;letter-spacing:.04em">TRIGGER</div>
          <div style="font-size:14px;font-weight:600;color:#0D0D0F;margin-top:2px">On Deploy</div>
          <div style="font-size:11px;color:#72727C;margin-top:4px">main · sha 84f2a</div>
          <div style="position:absolute;right:-6px;top:50%;transform:translateY(-50%);width:12px;height:12px;border-radius:99px;background:#3B9EFF;border:2.5px solid #FFF;box-shadow:0 0 0 1px rgba(59,158,255,.4)"></div>
        </div>
        <div class="d-n2" style="position:absolute;left:344px;top:114px;width:156px;padding:12px 14px;border-radius:16px;background:#FFFFFF;border:1px solid rgba(13,13,15,.11);box-shadow:0 12px 26px -14px rgba(0,0,0,.18)">
          <div style="font-size:10px;font-weight:600;color:#10B981;letter-spacing:.04em">ACTION</div>
          <div style="font-size:14px;font-weight:600;color:#0D0D0F;margin-top:2px">Warm Edge CDN</div>
          <div style="font-size:11px;color:#72727C;margin-top:4px">38 regions · 12ms</div>
          <div style="position:absolute;left:-6px;top:50%;transform:translateY(-50%);width:12px;height:12px;border-radius:99px;background:#10B981;border:2.5px solid #FFF;box-shadow:0 0 0 1px rgba(16,185,129,.4)"></div>
        </div>
      </div>`;
    const n1 = el.querySelector('.d-n1'), wire = el.querySelector('.d-wire'), wbg = el.querySelector('.d-wire-bg');
    const p1 = el.querySelector('.d-pulse1'), p2 = el.querySelector('.d-pulse2');
    const cubicPt = (t, x0, y0, cx1, cy1, cx2, cy2, x1, y1) => {
      const m = 1 - t;
      return [
        m*m*m*x0 + 3*m*m*t*cx1 + 3*m*t*t*cx2 + t*t*t*x1,
        m*m*m*y0 + 3*m*m*t*cy1 + 3*m*t*t*cy2 + t*t*t*y1,
      ];
    };
    return (T) => {
      const t = T % DUR;
      const ph = (t / DUR) * Math.PI * 2;
      const nx = 34 + Math.sin(ph) * 26;
      const ny = 108 + Math.cos(ph * 1.0) * 64;
      n1.style.left = nx + 'px';
      n1.style.top = ny + 'px';

      const x0 = nx + 154, y0 = ny + 38;
      const x1 = 344, y1 = 152;
      const dx = Math.max(60, Math.abs(x1 - x0) * 0.55);
      const cx1 = x0 + dx, cy1 = y0;
      const cx2 = x1 - dx, cy2 = y1;
      const d = `M ${x0} ${y0} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x1} ${y1}`;
      wire.setAttribute('d', d);
      wbg.setAttribute('d', d);

      const u1 = (t * 0.55) % 1;
      const u2 = (t * 0.55 + 0.5) % 1;
      const [ax, ay] = cubicPt(u1, x0, y0, cx1, cy1, cx2, cy2, x1, y1);
      const [bx, by] = cubicPt(u2, x0, y0, cx1, cy1, cx2, cy2, x1, y1);
      p1.setAttribute('cx', ax); p1.setAttribute('cy', ay);
      p2.setAttribute('cx', bx); p2.setAttribute('cy', by);
    };
  },

  // 5.4 Optical Color Loupe
  '5.4'(el) {
    el.innerHTML = `
      <div style="position:relative;width:440px;height:256px">
        <canvas class="d-sw" width="440" height="256" style="width:440px;height:256px;border-radius:18px;display:block;border:1px solid rgba(255,255,255,.12)"></canvas>
        <div class="d-loupe" style="position:absolute;width:106px;height:106px;border-radius:999px;border:2.5px solid #FAFAF8;box-shadow:0 16px 36px rgba(0,0,0,.55),0 0 0 1px rgba(0,0,0,.35);overflow:hidden;transform:translate(-50%,-50%)">
          <canvas class="d-zoom" width="106" height="106" style="width:106px;height:106px;display:block"></canvas>
          <div style="position:absolute;left:50%;top:50%;width:15px;height:15px;transform:translate(-50%,-50%);border:2px solid #FFF;box-shadow:0 0 0 1px rgba(0,0,0,.6);border-radius:2px"></div>
        </div>
        <div class="d-hex" style="position:absolute;padding:5px 10px;border-radius:99px;background:#0A0A0D;border:1px solid rgba(255,255,255,.16);color:#FAFAF8;font-family:var(--font-mono);font-size:11px;font-weight:600;display:flex;align-items:center;gap:6px;transform:translate(-50%, 62px);box-shadow:0 10px 24px rgba(0,0,0,.45)">
          <span class="d-dot" style="width:9px;height:9px;border-radius:99px"></span>
          <span class="d-code">#3B9EFF</span>
        </div>
      </div>`;
    const sw = el.querySelector('.d-sw'), sctx = sw.getContext('2d', { willReadFrequently: true });
    const zm = el.querySelector('.d-zoom'), zctx = zm.getContext('2d');
    const loupe = el.querySelector('.d-loupe'), hexBox = el.querySelector('.d-hex');
    const dot = el.querySelector('.d-dot'), code = el.querySelector('.d-code');

    // Paint rich studio swatch canvas
    const g1 = sctx.createLinearGradient(0, 0, 440, 256);
    g1.addColorStop(0, '#1D4ED8');
    g1.addColorStop(0.32, '#3B9EFF');
    g1.addColorStop(0.64, '#10B981');
    g1.addColorStop(1, '#F59E0B');
    sctx.fillStyle = g1;
    sctx.fillRect(0, 0, 440, 256);
    const g2 = sctx.createRadialGradient(310, 80, 8, 310, 80, 170);
    g2.addColorStop(0, 'rgba(244,63,94,0.85)');
    g2.addColorStop(1, 'rgba(244,63,94,0)');
    sctx.fillStyle = g2;
    sctx.fillRect(0, 0, 440, 256);
    // Add crisp graphic rings so pixels are clearly visible in loupe
    sctx.strokeStyle = 'rgba(255,255,255,0.45)';
    sctx.lineWidth = 5;
    for (let r = 34; r <= 120; r += 26) {
      sctx.beginPath(); sctx.arc(220, 128, r, 0, Math.PI * 2); sctx.stroke();
    }

    const toHex = (r, g, b) => '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
    const ptr = attachStagePointer(el);
    return {
      tick(T) {
        ptr.update();
        const t = T % DUR;
        const ph = (t / DUR) * Math.PI * 2;
        const cx = ptr.active ? Math.round(clamp(ptr.sx - 60, 14, 426)) : Math.round(220 + Math.sin(ph) * 124);
        const cy = ptr.active ? Math.round(clamp(ptr.sy - 47, 14, 242)) : Math.round(128 + Math.sin(ph * 2) * 52);

        loupe.style.left = hexBox.style.left = cx + 'px';
        loupe.style.top = hexBox.style.top = cy + 'px';

        const cell = 106 / 7;
        const img = sctx.getImageData(cx - 3, cy - 3, 7, 7).data;
        zctx.clearRect(0, 0, 106, 106);
        for (let j = 0; j < 7; j++) {
          for (let i = 0; i < 7; i++) {
            const idx = (j * 7 + i) * 4;
            zctx.fillStyle = `rgb(${img[idx]},${img[idx+1]},${img[idx+2]})`;
            zctx.fillRect(i * cell, j * cell, cell + 0.5, cell + 0.5);
          }
        }
        zctx.strokeStyle = 'rgba(255,255,255,0.22)';
        zctx.lineWidth = 1;
        for (let k = 1; k < 7; k++) {
          zctx.beginPath(); zctx.moveTo(k * cell, 0); zctx.lineTo(k * cell, 106); zctx.stroke();
          zctx.beginPath(); zctx.moveTo(0, k * cell); zctx.lineTo(106, k * cell); zctx.stroke();
        }
        const cIdx = (3 * 7 + 3) * 4;
        const hex = toHex(img[cIdx], img[cIdx+1], img[cIdx+2]);
        dot.style.background = hex;
        code.textContent = hex;
      },
      destroy() { ptr.destroy(); },
    };
  },

  // 5.5 Stereo Depth Card (VisionOS 3-plane parallax)
  '5.5'(el) {
    el.innerHTML = `
      <div style="perspective:920px;width:360px;height:230px;display:flex;align-items:center;justify-content:center">
        <div class="d-card" style="position:relative;width:330px;height:208px;border-radius:24px;transform-style:preserve-3d;background:linear-gradient(145deg,#FFFFFF,#F1F2F6);border:1px solid rgba(13,13,15,.11);box-shadow:0 28px 54px -22px rgba(13,13,15,.26)">
          <div class="d-glare" style="position:absolute;inset:0;border-radius:24px;pointer-events:none;overflow:hidden">
            <div class="d-sheen" style="position:absolute;width:240px;height:240px;border-radius:999px;background:radial-gradient(circle,rgba(255,255,255,.92),rgba(59,158,255,.16) 46%,transparent 72%);transform:translate(-50%,-50%)"></div>
          </div>
          <div style="position:absolute;inset:20px;transform:translateZ(24px);display:flex;flex-direction:column;justify-content:space-between;pointer-events:none">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span style="font-size:11px;font-weight:600;letter-spacing:.08em;color:#72727C">SPATIAL PASS</span>
              <span style="width:26px;height:26px;border-radius:99px;background:#0D0D0F;display:flex;align-items:center;justify-content:center;color:#FFF;font-size:12px">✦</span>
            </div>
            <div>
              <div style="font-size:24px;font-weight:700;letter-spacing:-0.03em;color:#0D0D0F">Continuity Pro</div>
              <div style="font-size:12px;color:#6E6E78;margin-top:2px">Z-Layer Parallax · 0 / 24 / 46px</div>
            </div>
          </div>
          <div style="position:absolute;right:22px;bottom:22px;transform:translateZ(46px);padding:7px 13px;border-radius:99px;background:#0D0D0F;color:#FAFAF8;font-size:12px;font-weight:600;box-shadow:0 12px 24px rgba(13,13,15,.28)">Active</div>
        </div>
      </div>`;
    const card = el.querySelector('.d-card'), sheen = el.querySelector('.d-sheen');
    return (T) => {
      const t = T % DUR;
      const ph = (t / DUR) * Math.PI * 2;
      const ry = Math.sin(ph) * 15;
      const rx = Math.cos(ph) * 10;
      card.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      sheen.style.left = (50 + Math.sin(ph) * 34) + '%';
      sheen.style.top = (50 - Math.cos(ph) * 34) + '%';
    };
  },

  // 5.6 Magnetic Vector Field (15×8 Dot Matrix Canvas)
  '5.6'(el) {
    const cvs = document.createElement('canvas');
    cvs.width = STAGE_W;
    cvs.height = STAGE_H;
    cvs.style.cssText = 'width:560px;height:350px;display:block;';
    el.appendChild(cvs);
    const ctx = cvs.getContext('2d');
    const cols = 15, rows = 8;
    const ox = 64, oy = 56, sx = (STAGE_W - 128) / (cols - 1), sy = (STAGE_H - 112) / (rows - 1);
    const ptr = attachStagePointer(el);

    return {
      tick(T) {
        ptr.update();
        const t = T % DUR;
        const ph = (t / DUR) * Math.PI * 2;
        const ax = ptr.active ? ptr.sx : (STAGE_W * 0.5 + Math.sin(ph) * 165);
        const ay = ptr.active ? ptr.sy : (STAGE_H * 0.5 + Math.sin(ph * 2) * 66);

        ctx.fillStyle = '#0A0A0D';
        ctx.fillRect(0, 0, STAGE_W, STAGE_H);

        const halo = ctx.createRadialGradient(ax, ay, 4, ax, ay, 118);
        halo.addColorStop(0, 'rgba(59,158,255,0.22)');
        halo.addColorStop(1, 'rgba(59,158,255,0)');
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, STAGE_W, STAGE_H);

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const bx = ox + c * sx;
            const by = oy + r * sy;
            const dx = ax - bx, dy = ay - by;
            const dist = Math.hypot(dx, dy);
            const influence = Math.exp(-(dist * dist) / (98 * 98));
            const pull = influence * 14;
            const px = bx + (dist > 0.1 ? (dx / dist) * pull : 0);
            const py = by + (dist > 0.1 ? (dy / dist) * pull : 0);
            const rad = 2.6 + influence * 3.4;

            ctx.beginPath();
            ctx.arc(px, py, rad, 0, Math.PI * 2);
            const R = Math.round(lerp(90, 110, influence));
            const G = Math.round(lerp(94, 196, influence));
            const B = Math.round(lerp(108, 255, influence));
            ctx.fillStyle = `rgba(${R},${G},${B},${(0.42 + influence * 0.58).toFixed(2)})`;
            ctx.fill();
          }
        }

        ctx.beginPath();
        ctx.arc(ax, ay, 11, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(110,196,255,0.85)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      },
      destroy() { ptr.destroy(); },
    };
  },

  // 6.1 Organic Harmonic Voice Wave
  '6.1'(el) {
    const cvs = document.createElement('canvas');
    cvs.width = STAGE_W;
    cvs.height = STAGE_H;
    cvs.style.cssText = 'width:560px;height:350px;display:block;';
    el.appendChild(cvs);
    const ctx = cvs.getContext('2d');
    const strands = [
      { amp: 86, freq: 1.9, spd: 2.6, color: 'rgba(59,158,255,0.88)', width: 3.2 },
      { amp: 68, freq: 2.7, spd: -2.1, color: 'rgba(110,231,255,0.68)', width: 2.2 },
      { amp: 52, freq: 3.5, spd: 3.3, color: 'rgba(250,250,248,0.52)', width: 1.6 },
    ];
    return (T) => {
      const t = T % DUR;
      const ph = (t / DUR) * Math.PI * 2;
      const energy = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(ph * 2 - 0.6));

      ctx.fillStyle = '#0A0A0D';
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      strands.forEach((s, idx) => {
        ctx.beginPath();
        for (let x = 24; x <= STAGE_W - 24; x += 4) {
          const u = (x - 24) / (STAGE_W - 48); // 0..1
          const env = Math.sin(u * Math.PI);
          const bell = env * env;
          const y = STAGE_H * 0.5
            + Math.sin(u * Math.PI * 2 * s.freq + ph * s.spd + idx) * s.amp * bell * energy
            + Math.sin(u * Math.PI * 2 * (s.freq * 1.7) - ph * 1.5) * (s.amp * 0.25) * bell * energy;
          if (x === 24) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.width;
        ctx.lineCap = 'round';
        ctx.stroke();
      });
      ctx.restore();

      // Subtle live status label
      ctx.fillStyle = 'rgba(250,250,248,0.52)';
      ctx.font = '500 12px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Listening · 48 kHz Harmonic Field', STAGE_W * 0.5, STAGE_H - 28);
    };
  },

  // 6.2 Crosshair Sparkline Scrub
  '6.2'(el) {
    const pts = [22, 30, 26, 44, 38, 56, 52, 68, 63, 84, 78, 92, 88, 98];
    const W = 400, H = 128;
    const coords = pts.map((v, i) => [
      (i / (pts.length - 1)) * W,
      H - (v / 105) * H
    ]);
    const pathD = coords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
    const areaD = `${pathD} L ${W} ${H} L 0 ${H} Z`;

    const uid = 'sp-' + Math.random().toString(36).slice(2, 7);
    el.innerHTML = `
      <div style="width:448px;padding:22px 24px;border-radius:22px;background:#FFFFFF;border:1px solid rgba(13,13,15,.09);box-shadow:0 18px 40px -22px rgba(0,0,0,.14)">
        <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:14px">
          <div>
            <div style="font-size:12px;color:#72727C;font-weight:500">Net Revenue · 14d</div>
            <div class="d-val" style="font-size:30px;font-weight:700;letter-spacing:-0.03em;font-variant-numeric:tabular-nums;color:#0D0D0F">$48,920</div>
          </div>
          <div class="d-day" style="font-size:12px;font-weight:600;padding:4px 10px;border-radius:99px;background:rgba(16,185,129,.12);color:#059669">Day 10</div>
        </div>
        <div style="position:relative;width:${W}px;height:${H}px">
          <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="overflow:visible;display:block">
            <defs>
              <linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="rgba(59,158,255,0.22)"/>
                <stop offset="100%" stop-color="rgba(59,158,255,0)"/>
              </linearGradient>
            </defs>
            <path d="${areaD}" fill="url(#${uid})"/>
            <path d="${pathD}" fill="none" stroke="#0D0D0F" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
            <line class="d-ln" x1="0" y1="0" x2="0" y2="${H}" stroke="rgba(13,13,15,0.28)" stroke-width="1.2" stroke-dasharray="3 3"/>
            <circle class="d-pt" cx="0" cy="0" r="5.5" fill="#3B9EFF" stroke="#FFF" stroke-width="2.5"/>
          </svg>
        </div>
      </div>`;
    const ln = el.querySelector('.d-ln'), pt = el.querySelector('.d-pt');
    const val = el.querySelector('.d-val'), day = el.querySelector('.d-day');
    const ptr = attachStagePointer(el);

    return {
      tick(T) {
        ptr.update();
        const t = T % DUR;
        const p = ptr.active ? clamp((ptr.sx - 80) / 400, 0, 1) : openHoldClose(t, 0.5, 2.2, 3.2, 2.0);
        const idxF = p * (pts.length - 1);
        const i0 = Math.floor(idxF), i1 = Math.min(pts.length - 1, i0 + 1);
        const frac = idxF - i0;
        const x = lerp(coords[i0][0], coords[i1][0], frac);
        const y = lerp(coords[i0][1], coords[i1][1], frac);
        const v = lerp(pts[i0], pts[i1], frac);

        ln.setAttribute('x1', x); ln.setAttribute('x2', x);
        pt.setAttribute('cx', x); pt.setAttribute('cy', y);
        val.textContent = '$' + Math.round(18000 + v * 420).toLocaleString();
        day.textContent = `Day ${Math.round(idxF) + 1}`;
      },
      destroy() { ptr.destroy(); },
    };
  },

  // 6.3 Kinetic Text Scramble Decode
  '6.3'(el) {
    const words = ['CONTINUITY', 'PRECISION ', 'SPATIAL UI'];
    const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-';
    el.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;gap:14px">
        <div style="font-size:11px;letter-spacing:.14em;color:#72727C;font-weight:600">DECODE STREAM · 60 FPS</div>
        <div class="d-txt" style="font-family:var(--font-mono);font-size:44px;font-weight:700;letter-spacing:.06em;color:#FAFAF8">CONTINUITY</div>
        <div style="width:260px;height:3px;border-radius:99px;background:rgba(255,255,255,.10);overflow:hidden">
          <div class="d-bar" style="height:100%;background:#3B9EFF;border-radius:99px"></div>
        </div>
      </div>`;
    const txt = el.querySelector('.d-txt'), bar = el.querySelector('.d-bar');
    return (T) => {
      const t = T % DUR;
      const seg = DUR / words.length; // 2.0s per word
      const wIdx = Math.floor(t / seg) % words.length;
      const local = (t % seg) / seg; // 0..1
      const target = words[wIdx];
      const reveal = clamp(local / 0.45, 0, 1);
      const resolved = Math.floor(reveal * target.length);
      let out = '';
      for (let i = 0; i < target.length; i++) {
        if (i < resolved) {
          out += target[i];
        } else if (target[i] === ' ') {
          out += ' ';
        } else {
          const seed = Math.floor(T * 24 + i * 7) % glyphs.length;
          out += glyphs[seed];
        }
      }
      txt.textContent = out;
      bar.style.width = (reveal * 100).toFixed(1) + '%';
    };
  },

  // 6.4 Concentric Activity Rings
  '6.4'(el) {
    const rings = [
      { r: 96, color: '#FF375F', bg: 'rgba(255,55,95,0.18)', target: 0.86, label: 'Move' },
      { r: 72, color: '#30D158', bg: 'rgba(48,209,88,0.18)', target: 0.74, label: 'Focus' },
      { r: 48, color: '#3B9EFF', bg: 'rgba(59,158,255,0.20)', target: 0.92, label: 'Craft' },
    ];
    el.innerHTML = `
      <div style="display:flex;align-items:center;gap:36px">
        <svg width="232" height="232" viewBox="-116 -116 232 232">
          ${rings.map((rg, i) => {
            const c = 2 * Math.PI * rg.r;
            return `
              <circle r="${rg.r}" fill="none" stroke="${rg.bg}" stroke-width="16"/>
              <circle class="d-rg-${i}" r="${rg.r}" fill="none" stroke="${rg.color}" stroke-width="16" stroke-linecap="round"
                stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${c.toFixed(2)}" transform="rotate(-90)"/>`;
          }).join('')}
        </svg>
        <div style="display:flex;flex-direction:column;gap:14px">
          ${rings.map((rg, i) => `
            <div>
              <div style="font-size:11px;font-weight:600;color:${rg.color};letter-spacing:.05em">${rg.label.toUpperCase()}</div>
              <div class="d-pct-${i}" style="font-size:24px;font-weight:700;color:#FAFAF8;font-variant-numeric:tabular-nums">0%</div>
            </div>`).join('')}
        </div>
      </div>`;
    const els = rings.map((rg, i) => ({
      rg,
      c: 2 * Math.PI * rg.r,
      arc: el.querySelector(`.d-rg-${i}`),
      pct: el.querySelector(`.d-pct-${i}`),
    }));
    return (T) => {
      const t = T % DUR;
      els.forEach((item, i) => {
        const p = openHoldClose(t, 0.3 + i * 0.16, 1.35, 3.6 + i * 0.1, 1.15);
        const val = item.rg.target * p;
        item.arc.setAttribute('stroke-dashoffset', (item.c * (1 - val)).toFixed(2));
        item.pct.textContent = Math.round(val * 100) + '%';
      });
    };
  },

  // 6.5 Spring Ink Calligraphic Stroke
  '6.5'(el) {
    const pathD = 'M 54 202 C 92 78, 152 68, 168 158 C 184 248, 248 232, 276 132 C 296 62, 344 74, 358 148 C 372 214, 424 198, 466 118';
    el.innerHTML = `
      <div style="position:relative;width:520px;height:280px">
        <svg width="520" height="280" viewBox="0 0 520 280">
          <path d="${pathD}" fill="none" stroke="rgba(13,13,15,0.08)" stroke-width="10" stroke-linecap="round"/>
          <path class="d-ink" d="${pathD}" fill="none" stroke="#0D0D0F" stroke-width="7.5" stroke-linecap="round"/>
          <circle class="d-nib" r="7" fill="#3B9EFF" stroke="#FAFAF8" stroke-width="2.5"/>
        </svg>
        <div style="position:absolute;bottom:14px;left:50%;transform:translateX(-50%);font-size:12px;color:#72727C;font-weight:500">Spring-Damper Ink Ribbon · 120Hz Path Sampling</div>
      </div>`;
    const ink = el.querySelector('.d-ink'), nib = el.querySelector('.d-nib');
    const len = 760;
    ink.style.strokeDasharray = len;
    return (T) => {
      const t = T % DUR;
      const p = openHoldClose(t, 0.4, 2.0, 3.6, 1.4);
      const total = ink.getTotalLength ? ink.getTotalLength() : len;
      ink.style.strokeDasharray = total;
      ink.style.strokeDashoffset = (total * (1 - p)).toFixed(2);
      if (ink.getPointAtLength) {
        const pt = ink.getPointAtLength(total * p);
        nib.setAttribute('cx', pt.x);
        nib.setAttribute('cy', pt.y);
      }
      nib.style.opacity = p > 0.01 ? 1 : 0;
    };
  },

  // 6.6 Live Waveform Audio Scrubber
  '6.6'(el) {
    const N = 44;
    const heights = Array.from({ length: N }, (_, i) => {
      const u = i / (N - 1);
      return Math.round(14 + 54 * Math.abs(Math.sin(u * 13.4 + 0.5) * Math.cos(u * 4.7)) + (i % 3) * 5);
    });
    el.innerHTML = `
      <div style="width:456px;padding:22px 24px;border-radius:22px;background:#14151B;border:1px solid rgba(255,255,255,.10)">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px">
          <div style="display:flex;align-items:center;gap:10px">
            <div style="width:32px;height:32px;border-radius:99px;background:#FAFAF8;color:#0A0A0D;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700">▶</div>
            <div>
              <div style="font-size:14px;font-weight:600;color:#FAFAF8">Studio Memo 04</div>
              <div style="font-size:11px;color:#8E8E98">Spatial Continuity · 24-bit WAV</div>
            </div>
          </div>
          <div class="d-tm" style="font-family:var(--font-mono);font-size:12px;color:#A1A1AA;font-variant-numeric:tabular-nums">00:00 / 00:42</div>
        </div>
        <div style="position:relative;height:84px;display:flex;align-items:center;justify-content:space-between;gap:4px">
          ${heights.map((h, i) => `<div class="d-b" data-h="${h}" style="flex:1;height:${h}px;border-radius:99px;background:rgba(255,255,255,.18);transition:background-color 80ms linear"></div>`).join('')}
          <div class="d-head" style="position:absolute;top:-4px;bottom:-4px;width:2px;background:#FAFAF8;border-radius:99px;box-shadow:0 0 12px rgba(255,255,255,.8)"></div>
        </div>
      </div>`;
    const bars = [...el.querySelectorAll('.d-b')];
    const head = el.querySelector('.d-head');
    const tm = el.querySelector('.d-tm');
    const ptr = attachStagePointer(el);
    return {
      tick(T) {
        ptr.update();
        const t = T % DUR;
        const p = ptr.active ? clamp((ptr.sx - 76) / 408, 0, 1) : openHoldClose(t, 0.35, 2.4, 3.25, 2.0);
        head.style.left = (p * 100).toFixed(2) + '%';
        const sec = Math.round(p * 42);
        tm.textContent = `00:${String(sec).padStart(2, '0')} / 00:42`;
        bars.forEach((b, i) => {
          const u = i / (N - 1);
          const dist = Math.abs(u - p);
          const baseH = Number(b.dataset.h);
          const boost = dist < 0.08 ? Math.cos((dist / 0.08) * Math.PI * 0.5) * 14 : 0;
          b.style.height = (baseH + boost).toFixed(1) + 'px';
          b.style.background = u <= p ? '#3B9EFF' : 'rgba(255,255,255,0.18)';
        });
      },
      destroy() { ptr.destroy(); },
    };
  },
};
