import { PATTERNS_1_4 } from './patterns-1-4.js';
import { PATTERNS_5_8 } from './patterns-5-8.js';

export const EDITIONS = [
  { id: 'all', label: 'All (50)' },
  { id: '1.0', label: '1.0 Spatial' },
  { id: '2.0', label: '2.0 State' },
  { id: '3.0', label: '3.0 Physics' },
  { id: '4.0', label: '4.0 Instruments' },
  { id: '5.0', label: '5.0 Optics' },
  { id: '6.0', label: '6.0 Acoustic' },
  { id: '7.0', label: '7.0 Desktop' },
  { id: '8.0', label: '8.0 Hardware' },
];

export const PATTERNS = [...PATTERNS_1_4, ...PATTERNS_5_8];

export function buildFullSkillPrompt(lang = 'en') {
  const header = lang === 'zh'
    ? '# UI 连续性动效完整规范（1.0–8.0 · 共 50 项）\n\n执行铁律：仅在现有代码库内修改状态过渡，优先纯 transform/opacity 防重排，旧内容前 30% 淡出、新内容过 50% 淡入防重影，桌面端时长取手机端 2/3，动画中途可随时打断，系统开启减弱动态效果时降级为 150ms 淡入淡出。\n\n'
    : '# UI Continuity & Motion Engineering Spec (1.0–8.0 · 50 Patterns)\n\nCore Rules: Edit transitions strictly inside the existing stack without adding bloat. Animate GPU-only transform/opacity, fade outgoing content within 25–35%, fade incoming content past 45–55%, shorten desktop durations to 2/3 of mobile, keep all motion interruptible mid-flight, and fall back to ~150ms fade under prefers-reduced-motion.\n\n';

  const body = PATTERNS.map((p) => {
    const prompt = lang === 'zh' ? p.promptZh : p.promptEn;
    return `## ${p.id} ${p.title}\n${prompt}`;
  }).join('\n\n');

  return header + body;
}

export function buildSkillMarkdown(lang = 'en') {
  const frontmatter = `---
name: ui-continuity-craft
description: Audit and polish UI state transitions with spatial continuity, tactile physics, optical shaders, and hardware feedback across Web, Electron, iOS, Android, and Flutter. Covers 50 production-verified patterns (Editions 1.0–8.0).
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
