// Continuity Craft Catalog — Editions 5.0 through 8.0 (24 Studies)
export const PATTERNS_5_8 = [
  // ===================== 5.0 OPTICAL GLASS & SPATIAL FIELDS (6) =====================
  {
    id: '5.1', edition: '5.0', theme: 'white',
    title: 'WebGL2 Liquid Glass Lens',
    subtitle: 'True 2.5D SDF convex edge refraction, RGB dispersion, and dual Fresnel rim.',
    curve: 'GLSL ES 3.00 SDF refraction', duration: 'realtime 60fps',
    promptEn: 'Build real optical liquid glass in WebGL2 instead of flat CSS blur: compute a rounded-box SDF and refract background UVs along its edge gradient with subtle RGB chromatic dispersion (1.12 / 1.00 / 0.88), dual directional Fresnel rim lighting, and a soft floating shadow.',
    promptZh: '用 WebGL2 实现真实液态玻璃透镜（禁用廉价平面 blur 充数）：计算圆角胶囊距离场与边缘梯度，沿边缘做凸透镜 UV 折射并给 RGB 通道做 1.12 / 1.00 / 0.88 轻色散，叠双方向菲涅尔亮边与悬浮柔影。',
    code: `/* GLSL convex bevel refraction + micro RGB dispersion */
float bevel = pow(1.0 - clamp(-d / 34.0, 0.0, 1.0), 2.1);
vec2 disp = -sdGrad(p, halfSize, rad) * (bevel * 28.0);
vec3 col = vec3(
  texture(u_bg, uv + disp * 1.12 / res).r,
  texture(u_bg, uv + disp * 1.00 / res).g,
  texture(u_bg, uv + disp * 0.88 / res).b
);`
  },
  {
    id: '5.2', edition: '5.0', theme: 'dark',
    title: 'Fluted Ribbed Glass Curtain',
    subtitle: 'Architectural vertical prism flutes optically slice glowing typography in GLSL.',
    curve: 'cos(fract(x/22) * 2π)', duration: 'realtime 60fps',
    promptEn: 'Render an architectural fluted ribbed glass pane in WebGL2: compute periodic cylindrical slope cos(fract(x / 22.0) * 2π) to slice horizontal refraction coordinates, blend subtle vertical frost taps, and add whisper-thin ridge specular glints.',
    promptZh: '建筑长虹压纹玻璃扫光：按 22px 竖条周期用 cos(phase * 2π) 计算横向折射偏移，混合轻微纵向柔焦和棱脊微高光，让覆盖区折射切片与未覆盖区锐利字迹形成强烈对比。',
    code: `float phase = fract((px.x - paneLeft) / 22.0);
float dx = cos(phase * 6.2831853) * 15.0;
vec3 refr = texture(u_bg, (px + vec2(dx, 0.0)) / res).rgb;`
  },
  {
    id: '5.3', edition: '5.0', theme: 'dark',
    title: 'Spatial Node-Graph Elastic Wire',
    subtitle: 'Horizontal-tangent cubic Bézier connector stretches smoothly with flowing pulses.',
    curve: 'Cubic Bézier + B(u) pulses', duration: 'realtime',
    promptEn: 'Connect movable canvas nodes with cubic Bézier curves whose control handles remain strictly horizontal (dx = max(80, |x3 - x0| * 0.55)). Stream lightweight glowing signal pulses along B(u) with sin(uπ) fade at both ports.',
    promptZh: '节点画布弹性贝塞尔连线：端口间用 3 次贝塞尔相连并锁定水平控制柄跨度，确保任意拖拽位置切线都不折角，信号光点直接按贝塞尔参数方程匀速流动并在两端柔和淡入淡出。',
    code: `const dx = Math.max(80, Math.abs(x3 - x0) * 0.55);
const d = \`M \${x0} \${y0} C \${x0 + dx} \${y0}, \${x3 - dx} \${y3}, \${x3} \${y3}\`;`
  },
  {
    id: '5.4', edition: '5.0', theme: 'white',
    title: 'Optical 7×7 Pixel Loupe',
    subtitle: 'Magnified 7×7 sampled pixel grid with dual-contrast reticle and live Hex badge.',
    curve: 'Live ImageData sampler', duration: 'realtime',
    promptEn: 'Build a Figma-style circular color loupe: sample a 7x7 pixel neighborhood around the pointer from the underlying canvas, draw crisp magnified cells with hairline grid dividers, frame the center pixel with ink+white strokes, and update a tabular Hex pill below.',
    promptZh: 'Figma 7×7 光学像素取色放大镜：实时读取光标周围 7×7 像素在圆镜内放大平铺，加极细网格线与黑白双层中心准星，下方黑色胶囊实时输出精确 Hex 色值。',
    code: `for (let gy = -3; gy <= 3; gy++)
  for (let gx = -3; gx <= 3; gx++)
    fillCell(gx + 3, gy + 3, sample(x + gx * 8, y + gy * 8));`
  },
  {
    id: '5.5', edition: '5.0', theme: 'white',
    title: 'VisionOS 3-Plane Depth Card',
    subtitle: 'True preserve-3d Z-planes (0 / 34 / 56px) shift in stereo parallax with cast shadow.',
    curve: 'perspective(900px) · Z-stack', duration: 'realtime',
    promptEn: 'Create a 3-plane spatial card using perspective(900px) and transform-style: preserve-3d. Place base at translateZ(0), floating mid-layer orb at translateZ(34px) with offset cast shadow at 4px, and foreground typography at translateZ(56px).',
    promptZh: 'VisionOS 三层空间景深卡：开启 900px 透视与 preserve-3d，把底面、中层悬浮几何体与前景文字分别放在 translateZ 0px / 34px / 56px，中层投影随倾角反向微移。',
    code: `.root { transform-style: preserve-3d; }
.base { transform: translateZ(0px); }
.orb  { transform: translateZ(34px); }
.fg   { transform: translateZ(56px); }`
  },
  {
    id: '5.6', edition: '5.0', theme: 'dark',
    title: 'Magnetic Dot-Matrix Field',
    subtitle: '153 micro-dots gently repel radially and illuminate into sky blue under probe.',
    curve: 'Gaussian vector repulsion', duration: 'realtime 60fps',
    promptEn: 'Render a uniform Canvas dot lattice and compute Gaussian proximity to the pointer: gently push nearby dots radially outward along the unit vector while scaling radius and interpolating luminance into crisp sky blue.',
    promptZh: '磁力微点向量场：在 Canvas 上排布均匀点阵，按各点到指针的高斯衰减距离沿单位向量轻柔外推，同步平滑放大点半径并过渡至天蓝高亮色。',
    code: `const g = Math.exp(-Math.pow(dist / 118, 2));
const x = bx + (dx / dist) * g * 20;
const r = lerp(2.2, 6.2, g);`
  },

  // ===================== 6.0 ACOUSTIC, DATA & EDITORIAL MOTION (6) =====================
  {
    id: '6.1', edition: '6.0', theme: 'white',
    title: 'Organic Harmonic Voice Wave',
    subtitle: 'Three layered sine strands tapered smoothly to zero at edges via sin(uπ)^1.85.',
    curve: 'Multi-harmonic + edge window', duration: 'realtime 60fps',
    promptEn: 'Draw a calm acoustic voice wave using 3 layered translucent sine strands with distinct phase speeds multiplied by a sin(uπ)^1.85 edge envelope so both ends rest cleanly at zero amplitude.',
    promptZh: '有机多频谐波声波：用 3 条叠加半透明正弦波乘以 sin(uπ)^1.85 边缘窗函数，让声波两端柔顺归零悬浮在留白中，随多频相位轻轻呼吸涌动。',
    code: `const win = Math.pow(Math.sin(u * Math.PI), 1.85);
const y = cy + Math.sin(u * Math.PI * 2 * freq - phase) * amp * win;`
  },
  {
    id: '6.2', edition: '6.0', theme: 'dark',
    title: 'Crosshair Sparkline Scrub',
    subtitle: 'Hairline vertical scrubber and floating tabular pill glide seamlessly along spline.',
    curve: 'Interpolated spline snap', duration: 'realtime',
    promptEn: 'Add stock-grade sparkline scrubbing: lock a dashed vertical hairline, glowing point, and floating tabular-nums readout pill directly onto the spline coordinate via smooth linear interpolation between adjacent samples.',
    promptZh: '曲线准星实时拖动：参考苹果股市，垂直虚线准星、发光圆点与顶部等宽价格胶囊通过相邻采样点线性插值死死吸附在曲线上顺滑移动。',
    code: `const px = lerp(pts[i0].x, pts[i1].x, frac);
const py = lerp(pts[i0].y, pts[i1].y, frac);
pill.textContent = '$' + lerp(pts[i0].v, pts[i1].v, frac).toFixed(2);`
  },
  {
    id: '6.3', edition: '6.0', theme: 'dark',
    title: 'Kinetic Text Scramble Decode',
    subtitle: 'Fixed-width monospace cells resolve left-to-right through a sky-blue flash.',
    curve: 'Sequential glyph lock', duration: '950ms decode',
    promptEn: 'Decode headlines in fixed-width monospace character spans so layout never shifts horizontally. Resolve characters sequentially left-to-right from faint glyphs through a brief accent flash into crisp white targets.',
    promptZh: '等宽字符解码矩阵：给每个字符锁死等宽容器防横向抖动，从左到右依次把浅灰随机字符经过一抹天蓝微闪定格为清晰目标词组。',
    code: `if (progress >= (i + 1) / len) span.textContent = target[i];
else span.textContent = GLYPHS[(tick + i * 7) % GLYPHS.length];`
  },
  {
    id: '6.4', edition: '6.0', theme: 'white',
    title: 'Concentric Activity Rings',
    subtitle: 'Three rounded-cap progress arcs fill smoothly with staggered easing and live readout.',
    curve: 'cubic-bezier(.32, .72, 0, 1)', duration: 'staggered arc fill',
    promptEn: 'Animate concentric SVG progress rings via stroke-dashoffset with stroke-linecap="round", subtle stagger between inner and outer rings, and a centered tabular-nums percentage counter.',
    promptZh: '同心活动圆环进度：三层圆角端点 SVG 进度弧用 stroke-dashoffset 配合轻微相位交错弹性填充，中央同步刷新等宽百分比数字。',
    code: `ring.setAttribute('stroke-dasharray', circ);
ring.setAttribute('stroke-dashoffset', circ * (1 - progress));`
  },
  {
    id: '6.5', edition: '6.0', theme: 'white',
    title: 'Spring Ink Calligraphic Stroke',
    subtitle: 'Organic SVG curve draws effortlessly behind a living cerulean nib dot.',
    curve: 'getPointAtLength() tracking', duration: '2350ms draw',
    promptEn: 'Reveal hand-drawn vector paths via stroke-dashoffset over a subtle architectural ghost line, tracking a living accent nib dot continuously at path.getPointAtLength(totalLength * progress).',
    promptZh: '墨水笔锋路径绘制：底层铺极淡参考线，前景墨线用 stroke-dashoffset 一气呵成绘出，同时用 getPointAtLength 让天蓝笔尖圆点实时领跑路径末端。',
    code: `path.setAttribute('stroke-dashoffset', len * (1 - p));
const pt = path.getPointAtLength(len * p);
nib.setAttribute('cx', pt.x); nib.setAttribute('cy', pt.y);`
  },
  {
    id: '6.6', edition: '6.0', theme: 'dark',
    title: 'Live Waveform Audio Scrubber',
    subtitle: 'Glowing playhead flips 46 bars from charcoal to white with local resonance.',
    curve: 'Gaussian local resonance', duration: 'realtime',
    promptEn: 'Build an audio waveform scrubber where played bars shift smoothly from muted charcoal to crisp white behind a glowing playhead needle, adding gentle local Gaussian height resonance right under the active playhead.',
    promptZh: '实时音频波形进度条：发光播放针划过 46 根音轨竖条时，已播部分由深灰翻为纯白，针下 26px 范围内的竖条按高斯衰减叠加微小共振呼吸。',
    code: `const near = Math.exp(-Math.pow((barX - headX) / 26, 2));
bar.style.height = baseH * (1 + near * 0.24 * Math.sin(t * 6 + i)) + 'px';`
  },

  // ===================== 7.0 PRO DESKTOP & CANVAS WORKFLOWS (6) =====================
  {
    id: '7.1', edition: '7.0', theme: 'white',
    title: 'Command Palette Breadcrumb Drill',
    subtitle: 'Sub-action navigation grows header breadcrumb while container height breathes.',
    curve: 'cubic-bezier(.32, .72, 0, 1)', duration: '420ms drill',
    promptEn: 'Keep command-palette sub-menus inside one persistent container: smoothly grow a header breadcrumb pill while adapting container height and sliding outgoing/incoming lists directionally with anti-ghosting fade windows.',
    promptZh: '命令面板面包屑钻取：点进子菜单绝不重弹新框，顶部平滑长出小面包屑标签，容器高度自动呼吸伸缩，旧列表前 34% 左退、新列表过 44% 右进。',
    code: `viewport.style.height = lerp(160, 112, p) + 'px';
crumb.style.maxWidth = (p * 86) + 'px';`
  },
  {
    id: '7.2', edition: '7.0', theme: 'dark',
    title: 'Safe-Triangle Submenu Intent',
    subtitle: 'Dynamic geometric tolerance triangle prevents accidental submenu close on diagonal move.',
    curve: 'Point-in-triangle geometry', duration: 'realtime',
    promptEn: 'Implement macOS/Radix safe-triangle hover intent for nested menus: build a triangle from the pointer origin to the submenu top-left and bottom-left corners, keeping the submenu open while moving diagonally inside it.',
    promptZh: '子菜单安全三角防误触：以指针起点与子菜单左上/左下角构成动态安全三角，鼠标斜着滑向子菜单中途擦过邻行时保持子菜单稳稳不关。',
    code: `/* Keep submenu open while pointer moves toward submenu corners */
const inSafeZone = pointInTriangle(cursor, prevCursor, subTopLeft, subBottomLeft);`
  },
  {
    id: '7.3', edition: '7.0', theme: 'dark',
    title: 'Snap-to-Grid Alignment Guides',
    subtitle: 'Hairline cerulean guides and exact pixel distance pill snap into view on lock.',
    curve: 'Magnetic edge snap', duration: 'realtime',
    promptEn: 'On canvas drag, snap moving blocks onto sibling edges or centers within an 8px threshold and fade in crisp 1.5px accent alignment guides plus a compact pixel-distance pill only while snapped.',
    promptZh: '画布磁吸对齐参考线：拖动组件靠近兄弟元素 8px 内自动吸附对齐，仅在对齐锁定时淡入 1.5px 辅助对齐线与精确像素间距胶囊。',
    code: `const locked = Math.abs(dragY - anchorY) < 8;
guideLine.style.opacity = locked ? '1' : '0';`
  },
  {
    id: '7.4', edition: '7.0', theme: 'white',
    title: 'Elastic Pull-to-Refresh Droplet',
    subtitle: 'Liquid droplet stretches from top edge until snap threshold turns into spinner.',
    curve: 'SVG goo tether + spring', duration: 'realtime',
    promptEn: 'Stretch a top-edge liquid droplet tether via SVG goo filter as the user pulls down to refresh; past the release threshold, cleanly detach into a rotating spinner ring and spring the list smoothly back.',
    promptZh: '液滴张力下拉刷新：列表下拉时顶部黑点用 SVG 粘连滤镜带表面张力拉伸，越过释放阈值干脆拉断转为独立旋转加载环，完成后弹性回位。',
    code: `if (pull < threshold) renderGooDroplet(pull);
else detachToSpinnerAndRefresh();`
  },
  {
    id: '7.5', edition: '7.0', theme: 'white',
    title: 'Multi-Select Marquee Lasso',
    subtitle: 'Translucent selection box highlights intersecting cards live with checkmark pops.',
    curve: 'Live AABB intersection', duration: 'realtime',
    promptEn: 'Render a translucent accent selection marquee from drag origin to pointer; evaluate axis-aligned bounding-box intersection every frame to highlight touched items and spring-pop selection checkmarks.',
    promptZh: '框选套索实时多选：绘制半透明主题色框选矩形，每帧做矩形相交检测，实时点亮被触碰卡片的边框并弹簧弹出选中对勾。',
    code: `const hit = !(r.right < x0 || r.left > x1 || r.bottom < y0 || r.top > y1);`
  },
  {
    id: '7.6', edition: '7.0', theme: 'dark',
    title: 'Resizable Split-Pane Divider',
    subtitle: 'Glowing grip pill tracks drag smoothly while adjacent panes reflow without jitter.',
    curve: 'Zero-transition live flex', duration: 'realtime',
    promptEn: 'Widen a 2px split-pane hairline into a luminous focus grip pill on hover/drag and update pane width directly with zero CSS width transition so resizing feels 1:1 instantaneous.',
    promptZh: '流体分栏拖拽切割：悬停或拖拽时中线亮成主题色握柄胶囊，直接 1:1 更新左右栏宽并禁止给窗口缩放加过渡延迟，保持跟手零粘滞。',
    code: `leftPane.style.width = clamp(pointerX - winLeft, 130, 320) + 'px';`
  },

  // ===================== 8.0 HARDWARE TACTILITY & FUTURE INTERFACES (6) =====================
  {
    id: '8.1', edition: '8.0', theme: 'white',
    title: 'Dieter Rams Physical Toggle',
    subtitle: 'Recessed shadow trough, dimpled thumb spring snap, and glowing LED pinhole.',
    curve: 'cubic-bezier(.20, 1.22, .34, 1)', duration: '420ms snap',
    promptEn: 'Craft a Dieter Rams / Braun tactile switch using layered inset trough shadows, a convex dimpled thumb sliding with subtle spring overshoot, and an adjacent recessed pinhole LED illuminating past midpoint.',
    promptZh: '博朗实体拨动开关：用多层 inset 内阴影做凹陷滑槽，带微凹指托的圆钮以轻微过冲弹簧滑切，过半瞬间联动右侧微型绿灯点亮。',
    code: `thumb.style.transform = \`translateX(\${easeSpring(u) * 92}px)\`;
led.style.boxShadow = on ? '0 0 14px rgba(16,185,129,.75)' : 'none';`
  },
  {
    id: '8.2', edition: '8.0', theme: 'dark',
    title: 'Nothing 17×17 Glyph LED Matrix',
    subtitle: 'Circular recessed micro-LED diffuser matrix with dual-ring glass halation.',
    curve: 'Canvas 17×17 radial mask', duration: '60fps bitmap',
    promptEn: 'Render a circular 17x17 micro-LED matrix over a recessed matte bezel. Keep unlit LEDs at 6% subtle gray; draw lit LEDs with both a crisp bright core and a wider low-opacity glass diffuser halation ring.',
    promptZh: 'Nothing 17×17 圆形点阵屏：在哑光凹陷圆盘内排布环形点阵，未点亮保留 6% 微弱灰底，点亮像素叠一层大半径低透明柔光晕模拟玻璃漫反射。',
    code: `if (Math.hypot(gx, gy) <= 8.15) {
  drawHalo(x, y, 7.6, val * 0.25);
  drawCore(x, y, 4.1, val);
}`
  },
  {
    id: '8.3', edition: '8.0', theme: 'dark',
    title: 'Mechanical Keycap Press Matrix',
    subtitle: 'Sculpted obsidian keycaps depress 5.5px with shadow compression and backlit legends.',
    curve: 'cubic-bezier(.32, .72, 0, 1)', duration: '180ms press',
    promptEn: 'Seat sculpted keycaps inside dark wells: on press, translateY down 5.5px and scale(0.96), compress bottom drop shadow height, soften top bevel highlight, and softly illuminate the key legend with accent backlight.',
    promptZh: '机械键帽按压矩阵：雕塑感深黑键帽坐落在暗色键槽里，按下时 translateY 下沉 5.5px、scale 0.96，同步压缩底部阴影厚度、弱化顶边高光并点亮克制背光字符。',
    code: `key.style.transform = \`translateY(\${press * 5.5}px) scale(\${1 - press * 0.04})\`;
key.style.color = press > 0.4 ? '#6EC4FF' : '#FAFAF8';`
  },
  {
    id: '8.4', edition: '8.0', theme: 'white',
    title: 'Spring Detent Rotary Encoder',
    subtitle: 'Matte aluminum knob snaps cleanly across 6 mechanical detents with spring overshoot.',
    curve: 'cubic-bezier(.20, 1.22, .34, 1)', duration: '420ms per step',
    promptEn: 'Build a Teenage Engineering-style segmented rotary encoder that snaps across discrete angular detents with subtle spring overshoot while illuminating active perimeter detent dots.',
    promptZh: '6 档机械阻尼旋钮：参考 Teenage Engineering，哑光白铝旋钮在 6 个离散角度档位间带轻微弹簧过冲精准卡位，外圈对应档位圆点同步点亮。',
    code: `const deg = lerp(DETENTS[prev], DETENTS[step], easeSpring(u));
knob.style.transform = \`rotate(\${deg}deg)\`;`
  },
  {
    id: '8.5', edition: '8.0', theme: 'white',
    title: 'Braun Analog Inertia Gauge',
    subtitle: 'Pivoted needle sweeps graduated semicircle with under-damped mechanical settle.',
    curve: 'under-damped spring needle', duration: '1250ms sweep',
    promptEn: 'Drive a pivoted analog needle across a 24-tick minimalist semicircle scale using an under-damped spring curve so fast target changes exhibit realistic subtle mechanical needle overshoot.',
    promptZh: '博朗模拟惯性仪表盘：半圆 24 根细密刻度下，黑色指针用欠阻尼弹簧曲线驱动旋转角，数值骤变时呈现真实机械表针的微弱惯性回稳。',
    code: `const deg = lerp(-80, 80, easeSpring(u));
needle.style.transform = \`rotate(\${deg}deg)\`;`
  },
  {
    id: '8.6', edition: '8.0', theme: 'dark',
    title: 'Biometric Aperture Lock Morph',
    subtitle: 'Rounded scanner frame morphs into circular ring and draws emerald verified check.',
    curve: 'rx 34→68 + stroke-dashoffset', duration: '700ms morph',
    promptEn: 'Morph a rounded-square biometric scanner frame smoothly into a circle (rx 34→68) after a gentle scan beam sweep, fill an outer verification ring, and draw an emerald checkmark via stroke-dashoffset.',
    promptZh: '生物识别光圈锁定：先在圆角方框内扫过极简识别光束，验证瞬间把 rx 平滑过渡为正圆并填满外圈进度环，最后用 stroke-dashoffset 一笔画出绿色对勾。',
    code: `frame.setAttribute('rx', lerp(34, 68, morph));
check.setAttribute('stroke-dashoffset', checkLen * (1 - checkP));`
  }
];
