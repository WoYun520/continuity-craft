---
name: ui-continuity-craft
description: Audit and polish UI state transitions with spatial continuity, tactile physics, optical shaders, hardware feedback, and AI Agent native UI across Web, Electron, iOS, Android, and Flutter. Covers 56 production-verified patterns (Editions 1.0–9.0).
---

# UI 连续性动效与去 Demo 化视觉规范（1.0–9.0 · 共 56 项）

## 工作流程
1. 先扫描当前项目里所有硬切/闪烁的状态跳转，列出 Top 10 优先改造点。
2. 每次只落地用户选定的 1–2 个过渡，绝不引入多余动画库。
3. 严格遵守下方的 56 条连续性模式规范与物理缓动参数。

核心铁律：
1. 动效连续性：仅在现有代码库内优化状态过渡，优先 GPU transform/opacity 防重排；旧内容前 30% 淡出、新内容过 50% 淡入防重影；桌面端时长取手机端 2/3；全部支持中途打断，prefers-reduced-motion 下统一降级为 150ms 淡入淡出。
2. 拒绝“灰框套白框”廉价 Demo 感：主体需落在有明确情绪的撞色底幕或对比色带上（如克莱因蓝×暖奶油、深墨绿×酸性青柠、黑曜石×晨曦流彩），渐变显式使用 `in oklch` 防止中间发灰。
3. 表面精修：严格遵循同心圆角（`外圆角 = 内圆角 + padding`），用多层透明 `box-shadow` 塑造物理悬浮厚度而非廉价 1px 灰线，图标笔触匹配文字字重。

## 1.1 Shared-Element Navigation
给列表进详情页加上空间连续性过渡：点击列表行时，行标题延续缩放为详情页主标题，缩略图延展为头图，原页面标题收为返回按钮；详情正文位移过 50% 后再淡入防重影，动画中途按返回必须能从当前帧原路退回。

## 1.2 Card Expand & Pull Dismiss
卡片点击时从原网格坑位直接展开为正文面板：全程保持不透明防止透出底层文字，单行标题直接缩放字号禁止复制节点交叉淡化，其余内容过半淡入；支持 1:1 下拉缩小至 0.82 并沿原路缩回对应卡片位。

## 1.3 Mini Bar Depth Expand
迷你播放条或悬浮胶囊展开为完整面板时，封面、标题与主按钮各自用 FLIP 飞入新位置；面板保持完全不透明，同时底层页面缩放至 0.94 并压暗 30% 建立景深层次。

## 1.4 Search Bar Dock & FLIP Filter
聚焦搜索框时搜索框平滑上移至顶栏、原页面标题前 30% 淡出、取消按钮滑入；输入筛选时复用原列表节点并按 FLIP 让匹配项从原位置平滑滑向顶部，未匹配项柔和淡出。

## 1.5 Zero-Redraw Chart Expand
数据摘要卡片展开为完整图表时，卡片里的微缩柱子直接通过 transform 连续延展为大图表柱体，核心数字按比例放大，横轴刻度等动画过 50% 再淡入，禁止销毁重绘。

## 1.6 Corner Popover & 25ms Stagger
弹出菜单以触发按钮边角为原点缩放展开，展开大半后内部条目间隔 25ms 依次淡入，悬停高亮块随光标平滑滑动；新增或删除条目时其余项用 FLIP 平移腾位。

## 1.7 Elastic Shared Tab Capsule
顶部标签或分段控件共用同一个选中胶囊：切换时前缘先走、后缘跟进，途中水平伸展且最长处高度压缩约 15%，到达后回弹落位，下方内容从目标标签同侧滑入。

## 1.8 Orthogonal FLIP Layout Reorder
网格切列表、排序或增删条目时，用纯 transform FLIP 让每张卡片从旧坐标平滑移向新坐标，避免跨行斜穿遮挡；系统开启减弱动态效果时降级为 150ms 淡入淡出。

## 2.1 Auto-Height Dynamic Island
灵动岛式自适应容器：当胶囊或弹窗在空闲、分析、完成状态间切换时，测量前后尺寸平滑呼吸过渡宽高与圆角，旧内容前 35% 柔和模糊退场、新内容 35% 后浮现，告别啪一下撑开。

## 2.2 Morphing Action Button
按钮原地状态闭环：点击主按钮按下缩至 0.95 回弹，加载态原地收缩成等宽圆环旋转，完成后再弹簧舒展成带绿勾的完成胶囊，状态闭环全部留在触发点本身。

## 2.3 Stacked Toast Deck
参考 Sonner 与 iOS 通知中心，最新通知保持 scale 1.0，其余依次以 0.93、0.86 缩放与递减透明度退后叠放，悬停或点击时平滑等距摊开。

## 2.4 Tabular Odometer Counter
所有实时余额与计数锁死 font-variant-numeric: tabular-nums，按位纵向滚轮切换并加 30ms 微交错，杜绝横向宽度抖动；交互 0ms 乐观落位，失败再轻微水平抖动回滚。

## 2.5 Calm AI Streaming & Thinking
优化 AI 流式输出界面：思考过程放入自动撑高容器并在开始回答时平滑收成一行耗时；正文按词做短位移柔和渐显，配呼吸圆点紧跟词尾，用户上翻历史时绝不强抢滚动条。

## 2.6 Directional Step Sheet
多步骤引导或支付流复用同一个弹窗外框：高度随每一步内容平滑呼吸伸缩，旧页前 34% 向反方向退场、新页过 44% 从行进方向滑入，顶部步骤条同步弹性移动。

## 3.1 Viscoelastic Island Split
灵动岛双活动液态分离：仅对底层黑色轮廓应用 SVG 高斯模糊加透明度矩阵粘连滤镜做出水银拉丝感，前景图标和文字放在独立未滤镜层保持绝对锐利，分离过 35% 再淡入次级图标。

## 3.2 Elastic Velocity Slider
橡皮筋加速度滑块：根据拖拽速度实时计算上方读数气泡倾角（限制在正负 16 度内）；拖过 0% 或 100% 边界时对滑轨施加横向拉伸加纵向压扁的橡皮筋阻尼，松手弹簧回位。

## 3.3 Magnetic Pull Button
磁吸双层视差按钮：在约 155px 引力半径内，按高斯衰减将按钮外框向光标偏移 34%，内部文字再多偏移 16% 制造细腻视差；光标离开后弹簧回位且点击热区保持锚定原位。

## 3.4 Gaussian Magnification Dock
高斯波浪放大 Dock：用指针到各图标中心的水平距离代入高斯曲线，连续计算每个图标的放大尺寸与上浮高度，由弹性布局顺滑推开邻格，禁止写死阶跃跳变。

## 3.5 Swipe-to-Action Tension Snap
左滑张力阈值吸附：手势 1:1 跟随，未过阈值显示中性灰，跨过物理阈值瞬间切换主题色并触发弹簧缩放确认；松手后行高平滑归零，下方列表行无缝上移补位。

## 3.6 Specular 3D Tilt Metal Card
实体卡 3D 物理倾转与扫光：设置 900px 透视并把 rotateX/Y 克制在正负 12 度内，同步偏移一层低透明径向高光与斜向金属反光带，开启减弱动态效果时全部归零。

## 4.1 Vernier Optical Ruler
光学焦距刻度尺：中央固定极细指示针，刻度按距中线水平距离以高斯曲线连续拉长变深，容器两侧加横向 mask-image 羽化消失，上方读数锁死 tabular-nums。

## 4.2 Split-Flap Mechanical Display
机械 3D 翻页牌：每格拆成上下静态层与上下翻片，0%–50% 让旧顶片 rotateX 从 0 折落到 -90 度并加深阴影，50%–100% 让新底片从 +90 度展平到 0，相邻格交错 85ms。

## 4.3 3D Card Deck Shuffle
3D 卡片栈无限洗牌：3 张卡按 1.0 / 0.93 / 0.86 缩放叠加微倾角，前卡带倾角向右上方划出弧线，在 50% 顶点处切换 z-index 绕回栈底，其余两卡同步放大前移。

## 4.4 Floating Selection Toolbar
文本选区悬浮胶囊：用 getBoundingClientRect 计算选区水平中点与顶边，选区完成后以 scale 0.88 到 1.0 配合 10px 上浮弹簧弹出黑底工具条，绝不挤动周边正文排版。

## 4.5 Precision Rotary Dial
瑞士精密旋钮表盘：沿 270 度圆弧排布 60 根放射刻度，按当前角度点亮已扫过刻度并在前端加柔和主题色过渡，内盘指示点与中央等宽数字同步旋转。

## 4.6 Variable Weight Typography Wave
可变字体字重光波：将单词拆成单字 span，用高斯波函数实时驱动 font-variation-settings 的 wght 轴在 220 到 860 之间连续呼吸变化，叠一层克制明暗起伏，零霓虹外发光。

## 5.1 WebGL2 Liquid Glass Lens
用 WebGL2 实现真实液态玻璃透镜（禁用廉价平面 blur 充数）：计算圆角胶囊距离场与边缘梯度，沿边缘做凸透镜 UV 折射并给 RGB 通道做 1.12 / 1.00 / 0.88 轻色散，叠双方向菲涅尔亮边与悬浮柔影。

## 5.2 Fluted Ribbed Glass Curtain
建筑长虹压纹玻璃扫光：按 22px 竖条周期用 cos(phase * 2π) 计算横向折射偏移，混合轻微纵向柔焦和棱脊微高光，让覆盖区折射切片与未覆盖区锐利字迹形成强烈对比。

## 5.3 Spatial Node-Graph Elastic Wire
节点画布弹性贝塞尔连线：端口间用 3 次贝塞尔相连并锁定水平控制柄跨度，确保任意拖拽位置切线都不折角，信号光点直接按贝塞尔参数方程匀速流动并在两端柔和淡入淡出。

## 5.4 Optical 7×7 Pixel Loupe
Figma 7×7 光学像素取色放大镜：实时读取光标周围 7×7 像素在圆镜内放大平铺，加极细网格线与黑白双层中心准星，下方黑色胶囊实时输出精确 Hex 色值。

## 5.5 VisionOS 3-Plane Depth Card
VisionOS 三层空间景深卡：开启 900px 透视与 preserve-3d，把底面、中层悬浮几何体与前景文字分别放在 translateZ 0px / 34px / 56px，中层投影随倾角反向微移。

## 5.6 Magnetic Dot-Matrix Field
磁力微点向量场：在 Canvas 上排布均匀点阵，按各点到指针的高斯衰减距离沿单位向量轻柔外推，同步平滑放大点半径并过渡至天蓝高亮色。

## 6.1 Organic Harmonic Voice Wave
有机多频谐波声波：用 3 条叠加半透明正弦波乘以 sin(uπ)^1.85 边缘窗函数，让声波两端柔顺归零悬浮在留白中，随多频相位轻轻呼吸涌动。

## 6.2 Crosshair Sparkline Scrub
曲线准星实时拖动：参考苹果股市，垂直虚线准星、发光圆点与顶部等宽价格胶囊通过相邻采样点线性插值死死吸附在曲线上顺滑移动。

## 6.3 Kinetic Text Scramble Decode
等宽字符解码矩阵：给每个字符锁死等宽容器防横向抖动，从左到右依次把浅灰随机字符经过一抹天蓝微闪定格为清晰目标词组。

## 6.4 Concentric Activity Rings
同心活动圆环进度：三层圆角端点 SVG 进度弧用 stroke-dashoffset 配合轻微相位交错弹性填充，中央同步刷新等宽百分比数字。

## 6.5 Spring Ink Calligraphic Stroke
墨水笔锋路径绘制：底层铺极淡参考线，前景墨线用 stroke-dashoffset 一气呵成绘出，同时用 getPointAtLength 让天蓝笔尖圆点实时领跑路径末端。

## 6.6 Live Waveform Audio Scrubber
实时音频波形进度条：发光播放针划过 46 根音轨竖条时，已播部分由深灰翻为纯白，针下 26px 范围内的竖条按高斯衰减叠加微小共振呼吸。

## 7.1 Command Palette Breadcrumb Drill
命令面板面包屑钻取：点进子菜单绝不重弹新框，顶部平滑长出小面包屑标签，容器高度自动呼吸伸缩，旧列表前 34% 左退、新列表过 44% 右进。

## 7.2 Safe-Triangle Submenu Intent
子菜单安全三角防误触：以指针起点与子菜单左上/左下角构成动态安全三角，鼠标斜着滑向子菜单中途擦过邻行时保持子菜单稳稳不关。

## 7.3 Snap-to-Grid Alignment Guides
画布磁吸对齐参考线：拖动组件靠近兄弟元素 8px 内自动吸附对齐，仅在对齐锁定时淡入 1.5px 辅助对齐线与精确像素间距胶囊。

## 7.4 Elastic Pull-to-Refresh Droplet
液滴张力下拉刷新：列表下拉时顶部黑点用 SVG 粘连滤镜带表面张力拉伸，越过释放阈值干脆拉断转为独立旋转加载环，完成后弹性回位。

## 7.5 Multi-Select Marquee Lasso
框选套索实时多选：绘制半透明主题色框选矩形，每帧做矩形相交检测，实时点亮被触碰卡片的边框并弹簧弹出选中对勾。

## 7.6 Resizable Split-Pane Divider
流体分栏拖拽切割：悬停或拖拽时中线亮成主题色握柄胶囊，直接 1:1 更新左右栏宽并禁止给窗口缩放加过渡延迟，保持跟手零粘滞。

## 8.1 Dieter Rams Physical Toggle
博朗实体拨动开关：用多层 inset 内阴影做凹陷滑槽，带微凹指托的圆钮以轻微过冲弹簧滑切，过半瞬间联动右侧微型绿灯点亮。

## 8.2 Nothing 17×17 Glyph LED Matrix
Nothing 17×17 圆形点阵屏：在哑光凹陷圆盘内排布环形点阵，未点亮保留 6% 微弱灰底，点亮像素叠一层大半径低透明柔光晕模拟玻璃漫反射。

## 8.3 Mechanical Keycap Press Matrix
机械键帽按压矩阵：雕塑感深黑键帽坐落在暗色键槽里，按下时 translateY 下沉 5.5px、scale 0.96，同步压缩底部阴影厚度、弱化顶边高光并点亮克制背光字符。

## 8.4 Spring Detent Rotary Encoder
6 档机械阻尼旋钮：参考 Teenage Engineering，哑光白铝旋钮在 6 个离散角度档位间带轻微弹簧过冲精准卡位，外圈对应档位圆点同步点亮。

## 8.5 Braun Analog Inertia Gauge
博朗模拟惯性仪表盘：半圆 24 根细密刻度下，黑色指针用欠阻尼弹簧曲线驱动旋转角，数值骤变时呈现真实机械表针的微弱惯性回稳。

## 8.6 Biometric Aperture Lock Morph
生物识别光圈锁定：先在圆角方框内扫过极简识别光束，验证瞬间把 rx 平滑过渡为正圆并填满外圈进度环，最后用 stroke-dashoffset 一笔画出绿色对勾。

## 9.1 OpenAI Voice Fluid Orb
用 WebGL2 实现有机 AI 语音液态球而非僵硬缩放圆：在柔和圆形 SDF 遮罩内叠加三层相位错开的流体波纹，让云雾湍流与球体呼吸随实时语音能量起伏，并向指针方向平滑牵引高光内核。

## 9.2 Thinking Trace Seamless Fold
设计零跳动的 AI 思维链折叠条：思考阶段在标题上扫过低对比度流光并逐条滑入推理步骤，完成后平滑收合为单行耗时摘要胶囊，同时下方正文柔顺显影，绝不触发突然跳屏。

## 9.3 Artifact Canvas FLIP Split
用 FLIP 空间连续性实现对话卡片到右侧 Artifact 画布的推开转场：左侧对话栏平滑收窄至 42%，气泡中的预览卡直接连续形变展开为右侧可编辑画布，共享标题栏且零闪烁重绘。

## 9.4 Cursor Inline Diff Stream
让 AI 行内代码 Diff 兼具清晰度与顺滑感：待删除行柔暗为半透明猩红，新增代码以翡翠绿微光自左向右流式刷入，点击 Accept ⌘⏎ 时平滑收合旧行并消隐高亮，周边代码零跳动。

## 9.5 Multi-Agent Swarm Topology
将多智能体协作可视化为克制而鲜活的拓扑流：主协调节点沿平滑三次贝塞尔路径并行派发发光任务包给 3 位专职 Agent，驱动各自圆环进度条柔顺填满，最后汇聚归流至「Shipped ✓」完成节点。

## 9.6 Generative UI Tool-Call Morph
让 AI 工具调用胶囊（如 get_forecast("Tokyo")）在原地无缝变形为富交互 Generative UI 卡片：用弹簧曲线平滑展开宽高与圆角，前 30% 淡出等宽工具标签，过 50% 柔顺浮现实时组件内容。