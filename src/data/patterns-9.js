export const PATTERNS_9 = [
  {
    id: '9.1',
    edition: '9.0',
    title: 'OpenAI Voice Fluid Orb',
    theme: 'white',
    curve: 'GLSL ES 3.00 fluid field + spring pull',
    duration: 'realtime 60fps',
    promptEn: 'Build an organic AI voice orb in WebGL2 instead of a static pulsing circle: layer 3 phase-shifted trigonometric fluid octaves inside a soft circular SDF mask, modulate internal cloud turbulence and radius breathing with live voice energy, and pull the specular core smoothly toward pointer input.',
    promptZh: '用 WebGL2 实现有机 AI 语音液态球而非僵硬缩放圆：在柔和圆形 SDF 遮罩内叠加三层相位错开的流体波纹，让云雾湍流与球体呼吸随实时语音能量起伏，并向指针方向平滑牵引高光内核。',
    code: `/* GLSL ES 3.00 — layered fluid cloud inside circular SDF */
float d = length(p) - (0.40 + 0.03 * u_energy);
float f = sin(p.x*5.2 + u_t*1.9) * cos(p.y*4.8 - u_t*1.4)
        + 0.5 * sin((p.x - p.y)*7.5 + u_t*2.6);
vec3 col = mix(vec3(0.08,0.42,0.96), vec3(0.76,0.92,1.0), 0.5 + 0.45*f);
fragColor = vec4(mix(bg, col, smoothstep(0.012, -0.012, d)), 1.0);`,
  },
  {
    id: '9.2',
    edition: '9.0',
    title: 'Thinking Trace Seamless Fold',
    theme: 'white',
    curve: 'cubic-bezier(.32, .72, 0, 1)',
    duration: '460ms fold · zero jump',
    promptEn: 'Design an AI reasoning trace accordion that never snaps layout: sweep a low-contrast specular shimmer across "Thinking..." while streaming stepped thoughts inside a clipped container, then collapse height smoothly to a compact summary pill as the final answer fades in below.',
    promptZh: '设计零跳动的 AI 思维链折叠条：思考阶段在标题上扫过低对比度流光并逐条滑入推理步骤，完成后平滑收合为单行耗时摘要胶囊，同时下方正文柔顺显影，绝不触发突然跳屏。',
    code: `/* Zero-jump collapsible reasoning tray */
.trace-body {
  display: grid;
  grid-template-rows: var(--open, 1fr);
  transition: grid-template-rows 460ms cubic-bezier(.32,.72,0,1),
              opacity 280ms ease;
}`,
  },
  {
    id: '9.3',
    edition: '9.0',
    title: 'Artifact Canvas FLIP Split',
    theme: 'white',
    curve: 'cubic-bezier(.32, .72, 0, 1)',
    duration: '520ms split morph',
    promptEn: 'Transition from an inline AI chat artifact card to a side-by-side workspace using FLIP continuity: compress the chat column smoothly to 42% while expanding the clicked preview card directly into the right-hand editable Canvas panel with shared header and live code/preview chrome.',
    promptZh: '用 FLIP 空间连续性实现对话卡片到右侧 Artifact 画布的推开转场：左侧对话栏平滑收窄至 42%，气泡中的预览卡直接连续形变展开为右侧可编辑画布，共享标题栏且零闪烁重绘。',
    code: `/* Shared-card expansion from chat bubble to split Canvas */
const p = easeApple(progress);
chatPane.style.width = lerp(420, 184, p) + 'px';
artifact.style.transform = \`translate(\${lerp(42,216,p)}px, \${lerp(136,24,p)}px)\`;
artifact.style.width = lerp(220, 292, p) + 'px';
artifact.style.height = lerp(96, 260, p) + 'px';`,
  },
  {
    id: '9.4',
    edition: '9.0',
    title: 'Cursor Inline Diff Stream',
    theme: 'dark',
    curve: 'cubic-bezier(.32, .72, 0, 1)',
    duration: '380ms stream + accept',
    promptEn: 'Animate AI inline code diffs with tactile clarity: dim removed lines in translucent crimson, sweep newly proposed emerald lines left-to-right with a soft scan highlight, and collapse deleted lines smoothly when Accept ⌘⏎ triggers so surrounding code never jumps.',
    promptZh: '让 AI 行内代码 Diff 兼具清晰度与顺滑感：待删除行柔暗为半透明猩红，新增代码以翡翠绿微光自左向右流式刷入，点击 Accept ⌘⏎ 时平滑收合旧行并消隐高亮，周边代码零跳动。',
    code: `/* Inline diff sweep & smooth deletion collapse */
addedLine.style.clipPath = \`inset(0 \${(1 - sweep)*100}% 0 0)\`;
removedLine.style.maxHeight = lerp(28, 0, acceptP) + 'px';
removedLine.style.opacity = String(1 - acceptP * 1.4);`,
  },
  {
    id: '9.5',
    edition: '9.0',
    title: 'Multi-Agent Swarm Topology',
    theme: 'dark',
    curve: 'cubic Bézier + phase-locked pulses',
    duration: '6.0s dispatch → converge',
    promptEn: 'Visualize multi-agent orchestration as a living calm graph: dispatch luminous token packets from a Coordinator node along horizontal cubic Bézier splines to parallel Specialist agents, fill their radial progress rings smoothly, and converge synthesized outputs into a verified Shipped node.',
    promptZh: '将多智能体协作可视化为克制而鲜活的拓扑流：主协调节点沿平滑三次贝塞尔路径并行派发发光任务包给 3 位专职 Agent，驱动各自圆环进度条柔顺填满，最后汇聚归流至「Shipped ✓」完成节点。',
    code: `/* Dispatch → parallel rings → converge along cubic splines */
const [px, py] = cubicPoint(u, x0, y0, x0 + dx, y0, x1 - dx, y1, x1, y1);
ring.style.strokeDashoffset = circum * (1 - workerProgress);
packet.setAttribute('opacity', Math.sin(u * Math.PI));`,
  },
  {
    id: '9.6',
    edition: '9.0',
    title: 'Generative UI Tool-Call Morph',
    theme: 'white',
    curve: 'cubic-bezier(.22, 1.14, .36, 1)',
    duration: '500ms pill → widget',
    promptEn: 'Morph an AI tool-call pill (e.g. get_forecast("Tokyo")) seamlessly into a rich Generative UI widget card in place: expand width, height, and border-radius smoothly with spring easing, cross-fade out the monospace tool badge inside the first 30%, and reveal the live interactive card past 50%.',
    promptZh: '让 AI 工具调用胶囊（如 get_forecast("Tokyo")）在原地无缝变形为富交互 Generative UI 卡片：用弹簧曲线平滑展开宽高与圆角，前 30% 淡出等宽工具标签，过 50% 柔顺浮现实时组件内容。',
    code: `/* In-place pill → Generative UI widget morph */
const p = easeSpring(progress);
box.style.width = lerp(228, 396, p) + 'px';
box.style.height = lerp(42, 186, p) + 'px';
pillLabel.style.opacity = clamp(1 - p * 3.2, 0, 1);
widgetBody.style.opacity = smoothstep(0.45, 0.92, p);`,
  },
];
