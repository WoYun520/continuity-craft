import { PATTERNS_1_4 } from './patterns-1-4.js';
import { PATTERNS_5_8 } from './patterns-5-8.js';
import { PATTERNS_9 } from './patterns-9.js';

export const EDITIONS = [
  { id: 'all', label: 'All (56)' },
  { id: '1.0', label: '1.0 Spatial' },
  { id: '2.0', label: '2.0 State' },
  { id: '3.0', label: '3.0 Physics' },
  { id: '4.0', label: '4.0 Instruments' },
  { id: '5.0', label: '5.0 Optics' },
  { id: '6.0', label: '6.0 Acoustic' },
  { id: '7.0', label: '7.0 Desktop' },
  { id: '8.0', label: '8.0 Hardware' },
  { id: '9.0', label: '9.0 AI Agent' },
];

export const CHAPTERS = [
  {
    num: '01',
    id: '1.0',
    title: 'Spatial Continuity',
    titleZh: '空间连续性',
    thesis: 'Elements never teleport — they morph, travel, and remember their geometric origin.',
    thesisZh: '元素绝不瞬移闪现，而是沿几何路径延续变形并记住出发位置。',
  },
  {
    num: '02',
    id: '2.0',
    title: 'State Continuity',
    titleZh: '状态连续性',
    thesis: 'Containers breathe across sizes and keep loading, confirmation, and streaming calm in place.',
    thesisZh: '容器在尺寸变化间平滑呼吸，把加载、确认与流式反馈留在原地闭环。',
  },
  {
    num: '03',
    id: '3.0',
    title: 'Tactile Physics',
    titleZh: '触感物理',
    thesis: 'Spring velocity, magnetic pull, and surface resistance make glass feel physically alive.',
    thesisZh: '用速度倾斜、磁吸牵引与弹性阻尼，让屏幕交互拥有真实物理手感。',
  },
  {
    num: '04',
    id: '4.0',
    title: 'Precision Instruments',
    titleZh: '精密仪表',
    thesis: 'Vernier scales, mechanical flaps, and tactile dials calibrated to industrial tolerances.',
    thesisZh: '把游标卡尺、机械翻页与精密刻度盘引入界面微交互。',
  },
  {
    num: '05',
    id: '5.0',
    title: 'Real-Time Optics',
    titleZh: '实时光学',
    thesis: 'True WebGL2 convex SDF refraction, chromatic dispersion, fluted glass, and depth parallax.',
    thesisZh: '以真实 WebGL2 凸透镜折射、色散、长虹玻璃与空间景深取代廉价假毛玻璃。',
  },
  {
    num: '06',
    id: '6.0',
    title: 'Acoustic & Data',
    titleZh: '声学与数据编排',
    thesis: 'Harmonic ribbons, scrubbed sparklines, and kinetic typography tuned to human cadence.',
    thesisZh: '谐波声浪、十字准星图表与音频波形条，让数据与声音以自然节奏呼吸。',
  },
  {
    num: '07',
    id: '7.0',
    title: 'Desktop Workflows',
    titleZh: '桌面级工作流',
    thesis: 'Power-user navigation, safe-triangle hover intent, marquee selection, and snap guides.',
    thesisZh: '命令面板下钻、安全三角防误触、框选套索与磁吸对齐线等桌面细节。',
  },
  {
    num: '08',
    id: '8.0',
    title: 'Hardware Metaphors',
    titleZh: '工业硬件隐喻',
    thesis: 'Dieter Rams switches, Nothing LED matrices, and sculpted mechanical keycaps in pure code.',
    thesisZh: '用纯代码重现博朗实体开关、Nothing 点阵圆盘与机械键帽的克制工业美学。',
  },
  {
    num: '09',
    id: '9.0',
    title: 'AI Agent Native UI',
    titleZh: 'AI Agent 原生交互',
    thesis: 'Fluid voice orbs, zero-jump reasoning folds, Canvas FLIP splits, inline diffs, and swarm graphs.',
    thesisZh: '面向 2026 智能体产品的液态语音球、思维链无缝折叠、画布推开、流式 Diff 与多智能体拓扑。',
  },
];

export const HERO_PRESETS = [
  { id: '5.1', label: 'Liquid Glass', labelZh: '液态玻璃折射' },
  { id: '1.1', label: 'Shared FLIP', labelZh: '共享元素导航' },
  { id: '2.1', label: 'Dynamic Island', labelZh: '灵动岛容器' },
];

export const TITLES_ZH = {
  '1.1': '共享元素页面导航',
  '1.2': '卡片展开与下拉收回',
  '1.3': '迷你条景深展开',
  '1.4': '搜索栏上浮与筛选',
  '1.5': '零重绘图表展开',
  '1.6': '锚点菜单与交错浮现',
  '1.7': '弹性共享标签胶囊',
  '1.8': '正交 FLIP 布局重排',
  '2.1': '灵动岛自适应容器',
  '2.2': '按钮原地变形闭环',
  '2.3': '景深叠放通知栈',
  '2.4': '等宽滚轮数字跳动',
  '2.5': '克制感 AI 流式输出',
  '2.6': '同框方向性多步抽屉',
  '3.1': '粘弹性灵动岛分裂',
  '3.2': '速度倾斜弹性滑块',
  '3.3': '磁吸牵引按钮',
  '3.4': '高斯放大 Dock 栏',
  '3.5': '左滑张力吸附归档',
  '3.6': '3D 钛金高光倾斜卡',
  '4.1': '光学游标精密标尺',
  '4.2': '机械翻页显示屏',
  '4.3': '3D 卡牌洗牌堆叠',
  '4.4': '悬浮选区工具条',
  '4.5': '精密阻尼旋转拨盘',
  '4.6': '可变字重波浪排版',
  '5.1': 'WebGL2 液态玻璃透镜',
  '5.2': '长虹竖纹玻璃幕布',
  '5.3': '节点连线弹性贝塞尔',
  '5.4': '7×7 像素光学吸色镜',
  '5.5': 'VisionOS 三层景深卡',
  '5.6': '磁力点阵矢量场',
  '6.1': '有机谐波语音声浪',
  '6.2': '十字准星折线图表',
  '6.3': '动态字形解码切换',
  '6.4': '同心圆环进度仪表',
  '6.5': '弹簧阻尼书法墨迹',
  '6.6': '实时音频波形拖拽条',
  '7.1': '命令面板面包屑下钻',
  '7.2': '安全三角子菜单防误触',
  '7.3': '磁吸网格与间距对齐线',
  '7.4': '下拉刷新粘弹性水滴',
  '7.5': '多选框选套索工具',
  '7.6': '可拖拽分屏调节栏',
  '8.1': '博朗物理拨动开关',
  '8.2': 'Nothing 17×17 点阵圆盘',
  '8.3': '机械键帽立体按压矩阵',
  '8.4': '磁阻棘轮旋转编码器',
  '8.5': '博朗模拟惯性指针表',
  '8.6': '生物识别光圈解锁',
  '9.1': 'AI 语音液态声纹球',
  '9.2': '思维链无缝呼吸折叠',
  '9.3': 'Artifact 画布 FLIP 推开',
  '9.4': 'Cursor 流式 Diff 与采纳',
  '9.5': '多智能体并行拓扑脉冲',
  '9.6': '工具调用→生成式卡片变形',
};

export const PATTERNS = [...PATTERNS_1_4, ...PATTERNS_5_8, ...PATTERNS_9].map((p) => ({
  ...p,
  titleZh: TITLES_ZH[p.id] || '',
}));

export function buildFullSkillPrompt(lang = 'en') {
  const header = lang === 'zh'
    ? '# UI 连续性动效与去 Demo 化视觉规范（1.0–9.0 · 共 56 项）\n\n核心铁律：\n1. 动效连续性：仅在现有代码库内优化状态过渡，优先 GPU transform/opacity 防重排；旧内容前 30% 淡出、新内容过 50% 淡入防重影；桌面端时长取手机端 2/3；全部支持中途打断，prefers-reduced-motion 下统一降级为 150ms 淡入淡出。\n2. 拒绝“灰框套白框”廉价 Demo 感：主体需落在有明确情绪的撞色底幕或对比色带上（如克莱因蓝×暖奶油、深墨绿×酸性青柠、黑曜石×晨曦流彩），渐变显式使用 `in oklch` 防止中间发灰。\n3. 表面精修：严格遵循同心圆角（`外圆角 = 内圆角 + padding`），用多层透明 `box-shadow` 塑造物理悬浮厚度而非廉价 1px 灰线，图标笔触匹配文字字重。\n\n'
    : '# UI Continuity Motion & Anti-Demo Surface Engineering Spec (1.0–9.0 · 56 Patterns)\n\nCore Rules:\n1. Motion Continuity: Edit transitions inside the existing stack without bloat. Animate GPU-only transform/opacity, fade outgoing content within 25–35%, fade incoming content past 45–55%, shorten desktop durations to 2/3 of mobile, keep every transition interruptible mid-flight, and fall back to ~150ms fade under prefers-reduced-motion.\n2. Anti-Demo Visual Craft: Never float mid-size white boxes inside generic light-grey panels. Anchor hero surfaces on intentional museum color-blocking or one contrasting obsidian ground, and interpolate multi-hue gradients `in oklch` so transitions never turn muddy grey.\n3. Surface Precision: Enforce concentric radii (`outerRadius = innerRadius + padding`), use layered transparent `box-shadow` elevation instead of flat grey borders, and align optical geometry + tabular numerals.\n\n';

  const body = PATTERNS.map((p) => {
    const prompt = lang === 'zh' ? p.promptZh : p.promptEn;
    return `## ${p.id} ${p.title}\n${prompt}`;
  }).join('\n\n');

  return header + body;
}

export function buildSkillMarkdown(lang = 'en') {
  const frontmatter = `---
name: ui-continuity-craft
description: Audit and polish UI state transitions with spatial continuity, tactile physics, optical shaders, hardware feedback, and AI Agent native UI across Web, Electron, iOS, Android, and Flutter. Covers 56 production-verified patterns (Editions 1.0–9.0).
---

`;
  const workflow = lang === 'zh'
    ? `## 工作流程\n1. 先扫描当前项目里所有硬切/闪烁的状态跳转，列出 Top 10 优先改造点。\n2. 每次只落地用户选定的 1–2 个过渡，绝不引入多余动画库。\n3. 严格遵守下方的 50 条连续性模式规范与物理缓动参数。\n\n`
    : `## Workflow\n1. Scan the existing codebase for abrupt state cuts or layout jumps and propose a prioritized Top-10 audit.\n2. Implement user-selected transitions incrementally using native APIs (FLIP, View Transitions, matchedGeometryEffect, WebGL2) without adding bloat.\n3. Follow the 50 Continuity Craft specifications below.\n\n`;

  return frontmatter + buildFullSkillPrompt(lang).replace('\n\n', '\n\n' + workflow);
}

export const CLI_SNIPPETS = {
  antigravity: `# One-line Agent Skills CLI (Antigravity / Claude / Cursor / Codex)
npx skills add <your-github>/continuity-craft

# Or install downloaded SKILL.md manually into Antigravity
mkdir -p ~/.gemini/config/skills/ui-continuity-craft
mv ~/Downloads/SKILL.md ~/.gemini/config/skills/ui-continuity-craft/SKILL.md`,
  claude: `# Install into Claude Code global or project skills
mkdir -p ~/.claude/skills/ui-continuity-craft
mv ~/Downloads/SKILL.md ~/.claude/skills/ui-continuity-craft/SKILL.md`,
  cursor: `# Install as a Cursor Rule (.cursor/rules)
mkdir -p .cursor/rules
mv ~/Downloads/SKILL.md .cursor/rules/ui-continuity-craft.mdc`,
};
