// Continuity Craft Catalog — Editions 1.0 through 4.0 (26 Studies)
export const PATTERNS_1_4 = [
  // ===================== 1.0 SPATIAL CONTINUITY (8) =====================
  {
    id: '1.1', edition: '1.0', theme: 'white',
    title: 'Shared-Element Navigation',
    subtitle: 'Row title and thumbnail morph directly into page header and hero.',
    curve: 'cubic-bezier(.32, .72, 0, 1)', duration: '520ms mobile · 350ms desktop',
    promptEn: 'Upgrade list-to-detail navigation with spatial continuity: morph the clicked row title into the detail page heading, expand its thumbnail into the hero media, and contract the previous title into the back button. Fade detail body copy in only past 50% displacement and allow instant mid-flight back interruption.',
    promptZh: '给列表进详情页加上空间连续性过渡：点击列表行时，行标题延续缩放为详情页主标题，缩略图延展为头图，原页面标题收为返回按钮；详情正文位移过 50% 后再淡入防重影，动画中途按返回必须能从当前帧原路退回。',
    code: `/* FLIP shared element — GPU transform only */
const dx = from.left - to.left, dy = from.top - to.top;
const sx = from.width / to.width, sy = from.height / to.height;
el.animate([
  { transform: \`translate(\${dx}px, \${dy}px) scale(\${sx}, \${sy})\` },
  { transform: 'none' }
], { duration: 480, easing: 'cubic-bezier(.32, .72, 0, 1)' });`
  },
  {
    id: '1.2', edition: '1.0', theme: 'dark',
    title: 'Card Expand & Pull Dismiss',
    subtitle: 'Card frame, radius, and cover expand into an opaque view; pull shrinks to 0.82.',
    curve: 'cubic-bezier(.32, .72, 0, 1)', duration: '500ms mobile · 340ms desktop',
    promptEn: 'Expand clicked cards directly from their grid slot using transform-only FLIP. Keep the expanding panel fully opaque, scale the single-line title directly without cross-fade duplication, fade body copy past 50%, and support 1:1 pull-to-dismiss shrinking toward 0.82 back into the origin slot.',
    promptZh: '卡片点击时从原网格坑位直接展开为正文面板：全程保持不透明防止透出底层文字，单行标题直接缩放字号禁止复制节点交叉淡化，其余内容过半淡入；支持 1:1 下拉缩小至 0.82 并沿原路缩回对应卡片位。',
    code: `/* 1:1 pull-to-dismiss scaling toward 0.82 */
const progress = Math.min(1, Math.max(0, dy / 160));
const scale = 1 - progress * 0.18;
card.style.transform = \`translateY(\${dy}px) scale(\${scale})\`;`
  },
  {
    id: '1.3', edition: '1.0', theme: 'dark',
    title: 'Mini Bar Depth Expand',
    subtitle: 'Mini player morphs to full sheet while background scales to 0.94 and dims 30%.',
    curve: 'cubic-bezier(.32, .72, 0, 1)', duration: '540ms mobile · 360ms desktop',
    promptEn: 'Morph the bottom mini player bar into a full opaque sheet where cover art, title, and primary control FLIP to their new slots. Simultaneously scale the underlying page to 0.94 and dim it by 30% to establish unmistakable Z-axis depth.',
    promptZh: '迷你播放条或悬浮胶囊展开为完整面板时，封面、标题与主按钮各自用 FLIP 飞入新位置；面板保持完全不透明，同时底层页面缩放至 0.94 并压暗 30% 建立景深层次。',
    code: `/* Underlying surface recedes on sheet expand */
feed.style.transform = \`scale(\${lerp(1, 0.94, p)})\`;
veil.style.opacity = String(p * 0.30);`
  },
  {
    id: '1.4', edition: '1.0', theme: 'white',
    title: 'Search Bar Dock & FLIP Filter',
    subtitle: 'Search input glides to top bar while matching rows slide smoothly upward.',
    curve: 'cubic-bezier(.32, .72, 0, 1)', duration: '380ms',
    promptEn: 'When focusing search, glide the search bar into the top bar, fade out the page title within 30%, and slide in the cancel button. As the user types, reuse existing row DOM nodes and FLIP-translate matching items smoothly into result order while non-matches fade out.',
    promptZh: '聚焦搜索框时搜索框平滑上移至顶栏、原页面标题前 30% 淡出、取消按钮滑入；输入筛选时复用原列表节点并按 FLIP 让匹配项从原位置平滑滑向顶部，未匹配项柔和淡出。',
    code: `/* Measure before filter, apply filter, invert Y delta */
const dy = prevRect.top - nextRect.top;
row.animate([{ transform: \`translateY(\${dy}px)\` }, { transform: 'none' }], {
  duration: 360, easing: 'cubic-bezier(.32, .72, 0, 1)'
});`
  },
  {
    id: '1.5', edition: '1.0', theme: 'dark',
    title: 'Zero-Redraw Chart Expand',
    subtitle: 'Compact summary bars grow directly into full chart columns without redraw.',
    curve: 'cubic-bezier(.32, .72, 0, 1)', duration: '520ms',
    promptEn: 'Expand metric summary cards into full charts by morphing the exact same sparkline or mini bars into full chart bars via transform-only FLIP. Scale summary numbers proportionally and delay axis labels until past 50% progress — never destroy and redraw the chart.',
    promptZh: '数据摘要卡片展开为完整图表时，卡片里的微缩柱子直接通过 transform 连续延展为大图表柱体，核心数字按比例放大，横轴刻度等动画过 50% 再淡入，禁止销毁重绘。',
    code: `/* Morph every mini bar to its exact target bar rect */
bars.forEach((bar, i) => flipFromRect(bar, miniBarRects[i], 500));`
  },
  {
    id: '1.6', edition: '1.0', theme: 'white',
    title: 'Corner Popover & 25ms Stagger',
    subtitle: 'Menu opens from trigger corner with 25ms staggered rows and gliding highlight.',
    curve: 'cubic-bezier(.32, .72, 0, 1)', duration: '360ms + 25ms stagger',
    promptEn: 'Anchor popovers and dropdown menus to the triggering button corner (transform-origin). Fade internal items in with a 25ms stagger after the shell opens halfway, glide a shared hover highlight pill with pointer movement, and FLIP-shift siblings smoothly on insert/remove.',
    promptZh: '弹出菜单以触发按钮边角为原点缩放展开，展开大半后内部条目间隔 25ms 依次淡入，悬停高亮块随光标平滑滑动；新增或删除条目时其余项用 FLIP 平移腾位。',
    code: `.popover { transform-origin: top right; }
/* Stagger menu items by 25ms */
items.forEach((el, i) => el.animate(fadeSlide, { delay: 90 + i * 25, duration: 220 }));`
  },
  {
    id: '1.7', edition: '1.0', theme: 'dark',
    title: 'Elastic Shared Tab Capsule',
    subtitle: 'Single active pill stretches mid-flight with 15% height squash before settling.',
    curve: 'cubic-bezier(.32, .72, 0, 1)', duration: '420ms mobile · 280ms desktop',
    promptEn: 'Share one active selection capsule across all tabs. On switch, lead with the front edge and trail with the rear edge so the pill stretches horizontally and compresses height by ~15% at peak velocity, then settles cleanly while panel content slides from the chosen tab side.',
    promptZh: '顶部标签或分段控件共用同一个选中胶囊：切换时前缘先走、后缘跟进，途中水平伸展且最长处高度压缩约 15%，到达后回弹落位，下方内容从目标标签同侧滑入。',
    code: `/* Leading edge faster, trailing edge lags -> natural stretch + 15% squash */
const lead = easeApple(clamp(u * 1.32, 0, 1));
const trail = easeApple(clamp((u - 0.14) / 0.86, 0, 1));
capsule.style.transform = \`scaleY(\${1 - Math.min(0.15, stretch * 0.12)})\`;`
  },
  {
    id: '1.8', edition: '1.0', theme: 'white',
    title: 'Orthogonal FLIP Layout Reorder',
    subtitle: 'Cards glide seamlessly between slots via pure transform without diagonal overlap.',
    curve: 'cubic-bezier(.32, .72, 0, 1)', duration: '440ms',
    promptEn: 'Animate grid-to-list switches, sorting, and insertions with First-Last-Invert-Play using transform only. Avoid diagonal collisions across grid rows and respect prefers-reduced-motion with a 150ms fade fallback.',
    promptZh: '网格切列表、排序或增删条目时，用纯 transform FLIP 让每张卡片从旧坐标平滑移向新坐标，避免跨行斜穿遮挡；系统开启减弱动态效果时降级为 150ms 淡入淡出。',
    code: `/* Standard FLIP loop */
const before = mapRects(nodes);
applyOrder();
nodes.forEach(el => invertAndPlay(el, before.get(el.id)));`
  },

  // ===================== 2.0 STATE CONTINUITY (6) =====================
  {
    id: '2.1', edition: '2.0', theme: 'white',
    title: 'Auto-Height Dynamic Island',
    subtitle: 'Container breathes smoothly across Ready, Analyzing, and Verified dimensions.',
    curve: 'cubic-bezier(.22, 1.10, .36, 1)', duration: '560ms spring',
    promptEn: 'Animate inline status pills and dynamic containers cleanly between varying widths and heights instead of snapping abruptly. Blur-fade outgoing content within the first 35% and bring incoming content in past 35% to eliminate double-text ghosting.',
    promptZh: '灵动岛式自适应容器：当胶囊或弹窗在空闲、分析、完成状态间切换时，测量前后尺寸平滑呼吸过渡宽高与圆角，旧内容前 35% 柔和模糊退场、新内容 35% 后浮现，告别啪一下撑开。',
    code: `/* Auto-height + width spring morph */
island.style.width = lerp(prev.w, next.w, easeSpring(u)) + 'px';
island.style.height = lerp(prev.h, next.h, easeSpring(u)) + 'px';`
  },
  {
    id: '2.2', edition: '2.0', theme: 'dark',
    title: 'Morphing Action Button',
    subtitle: 'Button presses to 0.94, contracts to circular spinner, and blooms into Sent ✓.',
    curve: 'cubic-bezier(.22, 1.10, .36, 1)', duration: '520ms per phase',
    promptEn: 'Keep primary action state inside the button itself rather than spawning detached toasts: tactile press to scale(0.95), contract width into a circular spinner (width === height), then spring-expand into a confirmation pill with checkmark.',
    promptZh: '按钮原地状态闭环：点击主按钮按下缩至 0.95 回弹，加载态原地收缩成等宽圆环旋转，完成后再弹簧舒展成带绿勾的完成胶囊，状态闭环全部留在触发点本身。',
    code: `/* Keep width === height during loading phase */
btn.style.width = phase === 'loading' ? '56px' : (phase === 'done' ? '132px' : '196px');`
  },
  {
    id: '2.3', edition: '2.0', theme: 'dark',
    title: 'Stacked Toast Deck',
    subtitle: 'Older notifications recede to 0.93 / 0.86 scale and fan open smoothly on hover.',
    curve: 'cubic-bezier(.32, .72, 0, 1)', duration: '440ms',
    promptEn: 'Stack multiple toast notifications in depth (1.0 / 0.93 / 0.86 scale with stepped Y-offset and opacity) so they stay compact. On hover or tap, smoothly fan all cards into equal vertical spacing at full scale.',
    promptZh: '参考 Sonner 与 iOS 通知中心，最新通知保持 scale 1.0，其余依次以 0.93、0.86 缩放与递减透明度退后叠放，悬停或点击时平滑等距摊开。',
    code: `/* Depth stack -> fanned list via pure transform */
const s = lerp(1 - i * 0.07, 1, open);
const y = lerp(baseY - i * 14, i * 86, open);
toast.style.transform = \`translateY(\${y}px) scale(\${s})\`;`
  },
  {
    id: '2.4', edition: '2.0', theme: 'white',
    title: 'Tabular Odometer Counter',
    subtitle: 'Independent vertical digit strips roll smoothly with zero horizontal jitter.',
    curve: 'cubic-bezier(.32, .72, 0, 1)', duration: '680ms + 30ms stagger',
    promptEn: 'Lock numeric counters with font-variant-numeric: tabular-nums and animate each changed digit vertically inside an overflow-clipped slot with subtle per-digit stagger. Pair with 0ms optimistic updates and a brief horizontal shake on async rollback.',
    promptZh: '所有实时余额与计数锁死 font-variant-numeric: tabular-nums，按位纵向滚轮切换并加 30ms 微交错，杜绝横向宽度抖动；交互 0ms 乐观落位，失败再轻微水平抖动回滚。',
    code: `.digits { font-variant-numeric: tabular-nums; }
.digit-win { height: 1em; overflow: hidden; }
.digit-strip { transform: translateY(calc(var(--n) * -1em)); }`
  },
  {
    id: '2.5', edition: '2.0', theme: 'white',
    title: 'Calm AI Streaming & Thinking',
    subtitle: 'Thinking panel collapses to one line as words fade softly behind a living dot.',
    curve: 'cubic-bezier(.32, .72, 0, 1)', duration: '145ms / word',
    promptEn: 'Polish AI streaming UI by placing reasoning traces in a smooth auto-height container that collapses to one line once answering begins. Fade each word in smoothly with a 5px upward lift led by a breathing dot ●, never hijacking user scroll.',
    promptZh: '优化 AI 流式输出界面：思考过程放入自动撑高容器并在开始回答时平滑收成一行耗时；正文按词做短位移柔和渐显，配呼吸圆点紧跟词尾，用户上翻历史时绝不强抢滚动条。',
    code: `/* Calm per-word entrance */
word.style.opacity = easeApple(p);
word.style.transform = \`translateY(\${(1 - p) * 5}px)\`;`
  },
  {
    id: '2.6', edition: '2.0', theme: 'dark',
    title: 'Directional Step Sheet',
    subtitle: 'Multi-step flow stays in one persistent modal with organic height adaptation.',
    curve: 'cubic-bezier(.32, .72, 0, 1)', duration: '480ms',
    promptEn: 'Keep multi-step onboarding or checkout inside one persistent sheet. Animate container height smoothly to match each step while outgoing content exits directionally (0–34%) and incoming content enters from the opposite side (44–100%).',
    promptZh: '多步骤引导或支付流复用同一个弹窗外框：高度随每一步内容平滑呼吸伸缩，旧页前 34% 向反方向退场、新页过 44% 从行进方向滑入，顶部步骤条同步弹性移动。',
    code: `/* Anti-ghosting directional step swap */
outSlide.style.opacity = clamp(1 - u / 0.34, 0, 1);
inSlide.style.opacity  = clamp((u - 0.44) / 0.56, 0, 1);`
  },

  // ===================== 3.0 TACTILE PHYSICS (6) =====================
  {
    id: '3.1', edition: '3.0', theme: 'white',
    title: 'Viscoelastic Island Split',
    subtitle: 'Secondary orb bridges and detaches via SVG surface-tension goo filter.',
    curve: 'cubic-bezier(.20, 1.18, .34, 1)', duration: '900ms split',
    promptEn: 'Split a secondary live activity badge from a primary capsule using an SVG feGaussianBlur + alpha feColorMatrix goo filter on the silhouette layer only, rendering sharp foreground text/icons in an unfiltered layer directly above.',
    promptZh: '灵动岛双活动液态分离：仅对底层黑色轮廓应用 SVG 高斯模糊加透明度矩阵粘连滤镜做出水银拉丝感，前景图标和文字放在独立未滤镜层保持绝对锐利，分离过 35% 再淡入次级图标。',
    code: `<filter id="goo">
  <feGaussianBlur in="SourceGraphic" stdDeviation="11" result="b"/>
  <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"/>
</filter>`
  },
  {
    id: '3.2', edition: '3.0', theme: 'dark',
    title: 'Elastic Velocity Slider',
    subtitle: 'Value pill tilts with drag velocity; overdrag stretches track like rubber.',
    curve: 'velocity torque + spring release', duration: 'realtime',
    promptEn: 'Tilt the floating slider readout dynamically from drag velocity (clamped to ±16deg). When dragging past 0% or 100%, apply rubber-band stretchX and squashY resistance to the track and spring smoothly back on release.',
    promptZh: '橡皮筋加速度滑块：根据拖拽速度实时计算上方读数气泡倾角（限制在正负 16 度内）；拖过 0% 或 100% 边界时对滑轨施加横向拉伸加纵向压扁的橡皮筋阻尼，松手弹簧回位。',
    code: `const tilt = clamp(vel * 11.5, -16, 16);
track.style.transform = \`scaleX(\${1 + over * 0.6}) scaleY(\${1 - over * 0.4})\`;
bubble.style.transform = \`translateX(-50%) rotate(\${tilt}deg)\`;`
  },
  {
    id: '3.3', edition: '3.0', theme: 'dark',
    title: 'Magnetic Pull Button',
    subtitle: 'Pointer gravity gently attracts button frame with deeper inner label parallax.',
    curve: 'Gaussian field + spring return', duration: 'realtime',
    promptEn: 'Within a ~155px magnetic radius, pull the button frame smoothly toward the cursor via Gaussian falloff (~34% of delta) while pulling its inner label slightly further (+16%) for tactile depth. Keep hit bounds anchored to rest position.',
    promptZh: '磁吸双层视差按钮：在约 155px 引力半径内，按高斯衰减将按钮外框向光标偏移 34%，内部文字再多偏移 16% 制造细腻视差；光标离开后弹簧回位且点击热区保持锚定原位。',
    code: `const g = Math.exp(-Math.pow(dist / 155, 2));
btn.style.transform = \`translate(\${dx * 0.34 * g}px, \${dy * 0.34 * g}px)\`;
label.style.transform = \`translate(\${dx * 0.16 * g}px, \${dy * 0.16 * g}px)\`;`
  },
  {
    id: '3.4', edition: '3.0', theme: 'white',
    title: 'Gaussian Magnification Dock',
    subtitle: 'Icons swell continuously along a smooth bell curve under cursor sweep.',
    curve: 'exp(-dist² / 2σ²)', duration: 'realtime',
    promptEn: 'Scale dock icons continuously from horizontal pointer distance using a Gaussian curve (exp(-dx² / 92²)), lifting active icons gently along Y while letting flex layout shift adjacent icons smoothly aside.',
    promptZh: '高斯波浪放大 Dock：用指针到各图标中心的水平距离代入高斯曲线，连续计算每个图标的放大尺寸与上浮高度，由弹性布局顺滑推开邻格，禁止写死阶跃跳变。',
    code: `const g = Math.exp(-Math.pow(Math.abs(cursorX - iconCenterX) / 92, 2));
const size = lerp(56, 92, g);
icon.style.transform = \`translateY(\${-g * 18}px)\`;`
  },
  {
    id: '3.5', edition: '3.0', theme: 'white',
    title: 'Swipe-to-Action Tension Snap',
    subtitle: 'Swiping past threshold snaps emerald confirmation pill and collapses row smoothly.',
    curve: '1:1 drag + spring snap', duration: '420ms collapse',
    promptEn: 'Track list row swipe 1:1 with pointer. Show neutral gray under threshold; crossing the physical threshold triggers an unmistakable emerald color + spring scale pop. On release, collapse row height cleanly to 0 while siblings glide up.',
    promptZh: '左滑张力阈值吸附：手势 1:1 跟随，未过阈值显示中性灰，跨过物理阈值瞬间切换主题色并触发弹簧缩放确认；松手后行高平滑归零，下方列表行无缝上移补位。',
    code: `underlay.style.background = pastThreshold ? '#10B981' : '#8E8E98';
pill.style.transform = \`scale(\${0.88 + springPop * 0.18})\`;`
  },
  {
    id: '3.6', edition: '3.0', theme: 'dark',
    title: 'Specular 3D Tilt Metal Card',
    subtitle: 'Rigid-body 3D tilt paired with low-contrast diagonal metallic sheen.',
    curve: 'perspective(920px) ±13°', duration: 'realtime',
    promptEn: 'Tilt hero cards in subtle 3D perspective (clamped to ±12deg) from pointer coordinates, paired with a low-contrast radial specular highlight and diagonal metallic reflection streak gliding smoothly across the surface.',
    promptZh: '实体卡 3D 物理倾转与扫光：设置 900px 透视并把 rotateX/Y 克制在正负 12 度内，同步偏移一层低透明径向高光与斜向金属反光带，开启减弱动态效果时全部归零。',
    code: `card.style.transform = \`rotateX(\${-ny * 10.5}deg) rotateY(\${nx * 13.5}deg)\`;
sheen.style.transform = \`translate(\${nx * 110}px, \${ny * 75}px)\`;`
  },

  // ===================== 4.0 PRECISION INSTRUMENTS (6) =====================
  {
    id: '4.1', edition: '4.0', theme: 'white',
    title: 'Vernier Optical Ruler',
    subtitle: 'Fine focal ticks elongate and brighten near center needle with edge mask fade.',
    curve: 'Gaussian lens + mask-image', duration: 'realtime',
    promptEn: 'Build a camera-style vernier ruler scrubber: keep a crisp accent needle centered, elongate and darken ticks near center via Gaussian falloff, fade both ruler edges with horizontal mask-image, and lock the readout above to tabular-nums.',
    promptZh: '光学焦距刻度尺：中央固定极细指示针，刻度按距中线水平距离以高斯曲线连续拉长变深，容器两侧加横向 mask-image 羽化消失，上方读数锁死 tabular-nums。',
    code: `const g = Math.exp(-Math.pow(dx / 56, 2));
tick.style.height = (baseH + g * 18) + 'px';
tick.style.opacity = 0.25 + g * 0.75;`
  },
  {
    id: '4.2', edition: '4.0', theme: 'dark',
    title: 'Split-Flap Mechanical Display',
    subtitle: 'True 3D top fold-down and bottom reveal with hinge shadow and 85ms stagger.',
    curve: '3D rotateX 0→-90° / 90°→0', duration: '440ms + 85ms stagger',
    promptEn: 'Split each display character into upper and lower halves across a 2px hinge. Fold the outgoing top flap rotateX(0 to -90deg) with progressive shadow in the first 50%, then swing the incoming bottom flap rotateX(90 to 0deg) in the second 50%, staggered 85ms per cell.',
    promptZh: '机械 3D 翻页牌：每格拆成上下静态层与上下翻片，0%–50% 让旧顶片 rotateX 从 0 折落到 -90 度并加深阴影，50%–100% 让新底片从 +90 度展平到 0，相邻格交错 85ms。',
    code: `/* 0..0.5 fold top down; 0.5..1 swing new bottom in */
topFlap.style.transform = \`rotateX(\${-p * 90}deg)\`;
botFlap.style.transform = \`rotateX(\${(1 - p) * 90}deg)\`;`
  },
  {
    id: '4.3', edition: '4.0', theme: 'dark',
    title: '3D Card Deck Shuffle',
    subtitle: 'Front card arcs outward, swaps z-index at apex, and tucks smoothly behind stack.',
    curve: 'cubic-bezier(.32, .72, 0, 1)', duration: '1100ms cycle',
    promptEn: 'Stack 3 cards with stepped depth scale (1.0 / 0.93 / 0.86) and subtle alternating rotation. On shuffle, arc the front card right, drop its z-index behind the stack cleanly at 50% apex, and glide it into the back slot while remaining cards advance.',
    promptZh: '3D 卡片栈无限洗牌：3 张卡按 1.0 / 0.93 / 0.86 缩放叠加微倾角，前卡带倾角向右上方划出弧线，在 50% 顶点处切换 z-index 绕回栈底，其余两卡同步放大前移。',
    code: `/* Swap z-index cleanly at apex (u === 0.5) */
card.style.zIndex = u < 0.5 ? 35 : 5;
card.style.transform = \`translate(\${x}px, \${y}px) rotate(\${rot}deg) scale(\${sc})\`;`
  },
  {
    id: '4.4', edition: '4.0', theme: 'white',
    title: 'Floating Selection Toolbar',
    subtitle: 'Contextual pill springs directly above active text range without shifting prose.',
    curve: 'cubic-bezier(.22, 1.14, .36, 1)', duration: '380ms',
    promptEn: 'Measure the selected text range via getBoundingClientRect() and spring-pop a compact pill toolbar centered directly above it (scale 0.88→1.0 + 10px lift) without causing layout shift in surrounding copy.',
    promptZh: '文本选区悬浮胶囊：用 getBoundingClientRect 计算选区水平中点与顶边，选区完成后以 scale 0.88 到 1.0 配合 10px 上浮弹簧弹出黑底工具条，绝不挤动周边正文排版。',
    code: `const rect = selection.getRangeAt(0).getBoundingClientRect();
bar.style.left = rect.left + rect.width / 2 - barW / 2 + 'px';
bar.style.top  = rect.top - 56 + 'px';`
  },
  {
    id: '4.5', edition: '4.0', theme: 'white',
    title: 'Precision Rotary Dial',
    subtitle: '60 radial watch ticks illuminate around a 270° instrument sweep.',
    curve: '270° radial arc', duration: 'realtime',
    promptEn: 'Arrange 60 crisp radial SVG ticks along a 270deg arc around a clean circular dial. Light ticks up to the current angle with an accent highlight at the leading edge, rotate an inner indicator dot in sync, and show a centered tabular-nums readout.',
    promptZh: '瑞士精密旋钮表盘：沿 270 度圆弧排布 60 根放射刻度，按当前角度点亮已扫过刻度并在前端加柔和主题色过渡，内盘指示点与中央等宽数字同步旋转。',
    code: `const deg = -135 + (i / 59) * 270;
const headBoost = Math.exp(-Math.pow((i - activeIdx) / 3.5, 2));`
  },
  {
    id: '4.6', edition: '4.0', theme: 'dark',
    title: 'Variable Weight Typography Wave',
    subtitle: 'Continuous wght axis breathes 220→860 across individual letters with zero glow.',
    curve: 'Gaussian wave · wght 220..860', duration: 'realtime',
    promptEn: 'Split a display word into per-character spans and continuously drive font-variation-settings "wght" (220→860), subtle vertical breathing, and luminance opacity via a sweeping Gaussian wave — zero neon glow.',
    promptZh: '可变字体字重光波：将单词拆成单字 span，用高斯波函数实时驱动 font-variation-settings 的 wght 轴在 220 到 860 之间连续呼吸变化，叠一层克制明暗起伏，零霓虹外发光。',
    code: `const g = Math.exp(-Math.pow((idx - wavePos) / 1.85, 2));
const wght = Math.round(220 + g * 640);
char.style.fontVariationSettings = \`'wght' \${wght}\`;`
  }
];
