# Continuity●

**56 个去 AI 味的实时 60fps 交互动效研究 —— 面向 Claude Code、Cursor、Codex 与 Google Antigravity 的开源 UI 连续性动效 Skill 与暗黑光学交互展馆。**

[**在线体验展馆 ↗**](https://woyun520.github.io/continuity-craft/) · [English](./README.md) · [简体中文](./README.zh-CN.md)

![Continuity● 极黑光学剧场首页](./assets/preview-monograph-hero.png)

AI 写静态界面已经越来越快，但一到**状态切换和微交互**就瞬间露馅：弹窗啪一下硬切、标签生硬跳变、拿平淡的 `backdrop-filter: blur()` 冒充液态玻璃、AI 思考流与代码 Diff 剧烈跳动。

**Continuity●** 用两样东西彻底解决「AI 界面动效僵硬」：
1. **一套开箱即用的 56 项 Agent Skill（`skills/ui-continuity-craft/SKILL.zh-CN.md` & `SKILL.md`）**：覆盖 **1.0 至 9.0** 九大篇章（含 **AI Agent 原生界面篇**），不绑死前端框架（Web / React / Vue / Electron / iOS / Android / Flutter 通用）。
2. **一个零视频、纯代码 60fps 实时交互展馆**：全部 56 项研究均由原生 **WebGL2、Canvas 2D、SVG 与 GPU 合成 CSS** 实时渲染，内置开屏 **`6×6 标本矩阵`**、全局同频 **`Before（Default AI）vs. After（Continuity●）` 双屏对比**、**逐帧时间轴搓条 + 物理示波器**、**`0.3× Slow-Mo` 慢动作拆解**、以及**整站级 Playground 一键开关对比**。

![6×6 暗房标本矩阵](./assets/preview-wall-6x6.png)

---

## 一键安装 Agent Skill

### 命令行一键安装（`agentskills.io`）
```bash
npx skills add WoYun520/continuity-craft
```

### 手动安装到你的 AI 编程工具
- **Google Antigravity**：将 `skills/ui-continuity-craft/` 复制到 `~/.gemini/config/skills/ui-continuity-craft/`
- **Claude Code**：将 `skills/ui-continuity-craft/` 复制到 `~/.claude/skills/ui-continuity-craft/`
- **Cursor**：将 `skills/ui-continuity-craft/SKILL.zh-CN.md`（或英文版 `SKILL.md`）复制到项目 `.cursor/rules/ui-continuity-craft.mdc`

---

## 九大篇章 · 共 56 项研究

| 篇章 | 主题方向 | 数量 | 代表作品 | 支持手摸交互 |
| :--- | :--- | :---: | :--- | :--- |
| **1.0 Spatial** | 空间连续性与 FLIP 布局 | 8 | 共享元素导航、卡片下拉收回、弹性共享标签胶囊 | `1.7` 点击切换 |
| **2.0 State** | 自适应容器与状态闭环 | 6 | 灵动岛自动撑高、按钮原地变形闭环、克制感 AI 流式输出 | — |
| **3.0 Physics** | 弹簧物理、磁吸与惯性 | 6 | 速度倾斜滑块、磁吸按钮、高斯放大 Dock、3D 钛金反光卡 | `3.2` `3.3` `3.4` `3.6` |
| **4.0 Instruments** | 精密微仪表与读数 | 6 | 游标光学卡尺、阻尼刻度旋钮、精密数字读数 | — |
| **5.0 Optics** | 实时 WebGL2 光学与空间景深 | 6 | **WebGL2 液态玻璃凸透镜**、**长虹玻璃幕布**、节点弹性连线、7×7 吸色镜 | `5.1` `5.2` `5.3` `5.4` `5.6` |
| **6.0 Acoustic** | 有机声波与数据编排 | 6 | 谐波声浪、十字准星折线图、音频波形条拖放 | `6.2` `6.6` |
| **7.0 Desktop** | 桌面级专业工作流 | 6 | `⌘K` 面包屑下钻、安全三角子菜单、框选套索、磁吸对齐线 | — |
| **8.0 Hardware** | 博朗 / Nothing 工业硬件隐喻 | 6 | Dieter Rams 实体开关、**Nothing 17×17 点阵圆盘**、机械键帽 | `8.1` `8.3` |
| **9.0 AI Agent** | AI 智能体原生交互 | 6 | **AI 语音液态球**、思维链平滑折叠、Artifact FLIP 分屏、行内 Diff、**多智能体拓扑** | `9.1` `9.2` |

![交互主舞台与光学焦框](./assets/preview-studio-theater.png)

![整站 Playground 一键切换开关](./assets/preview-playground.png)

---

## 本地运行与一键部署

```bash
git clone https://github.com/WoYun520/continuity-craft.git
cd continuity-craft
npm install
npm run dev
```

浏览器打开 `http://localhost:5173` 即可把玩全部 56 项研究。

- **GitHub Pages**：推送到 `main` 分支后，内置的 `.github/workflows/deploy-pages.yml` 会自动构建部署。
- **Vercel**：`npx vercel --prod`
- **Cloudflare Pages**：`npm run build && npx wrangler pages deploy dist --project-name continuity-craft`

## 开源协议

[MIT](./LICENSE)
