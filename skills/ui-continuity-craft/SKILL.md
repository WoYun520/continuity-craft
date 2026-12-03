---
name: ui-continuity-craft
description: Audit and polish UI state transitions with spatial continuity, tactile physics, optical shaders, hardware feedback, and AI Agent native UI across Web, Electron, iOS, Android, and Flutter. Covers 56 production-verified patterns (Editions 1.0–9.0).
---

# UI Continuity Motion & Anti-Demo Surface Engineering Spec (1.0–9.0 · 56 Patterns)

## Workflow
1. Scan the existing codebase for abrupt state cuts or layout jumps and propose a prioritized Top-10 audit.
2. Implement user-selected transitions incrementally using native APIs (FLIP, View Transitions, matchedGeometryEffect, WebGL2) without adding bloat.
3. Follow the 56 Continuity Craft specifications below.

Core Rules:
1. Motion Continuity: Edit transitions inside the existing stack without bloat. Animate GPU-only transform/opacity, fade outgoing content within 25–35%, fade incoming content past 45–55%, shorten desktop durations to 2/3 of mobile, keep every transition interruptible mid-flight, and fall back to ~150ms fade under prefers-reduced-motion.
2. Anti-Demo Visual Craft: Never float mid-size white boxes inside generic light-grey panels. Anchor hero surfaces on intentional museum color-blocking or one contrasting obsidian ground, and interpolate multi-hue gradients `in oklch` so transitions never turn muddy grey.
3. Surface Precision: Enforce concentric radii (`outerRadius = innerRadius + padding`), use layered transparent `box-shadow` elevation instead of flat grey borders, and align optical geometry + tabular numerals.

## 1.1 Shared-Element Navigation
Upgrade list-to-detail navigation with spatial continuity: morph the clicked row title into the detail page heading, expand its thumbnail into the hero media, and contract the previous title into the back button. Fade detail body copy in only past 50% displacement and allow instant mid-flight back interruption.

## 1.2 Card Expand & Pull Dismiss
Expand clicked cards directly from their grid slot using transform-only FLIP. Keep the expanding panel fully opaque, scale the single-line title directly without cross-fade duplication, fade body copy past 50%, and support 1:1 pull-to-dismiss shrinking toward 0.82 back into the origin slot.

## 1.3 Mini Bar Depth Expand
Morph the bottom mini player bar into a full opaque sheet where cover art, title, and primary control FLIP to their new slots. Simultaneously scale the underlying page to 0.94 and dim it by 30% to establish unmistakable Z-axis depth.

## 1.4 Search Bar Dock & FLIP Filter
When focusing search, glide the search bar into the top bar, fade out the page title within 30%, and slide in the cancel button. As the user types, reuse existing row DOM nodes and FLIP-translate matching items smoothly into result order while non-matches fade out.

## 1.5 Zero-Redraw Chart Expand
Expand metric summary cards into full charts by morphing the exact same sparkline or mini bars into full chart bars via transform-only FLIP. Scale summary numbers proportionally and delay axis labels until past 50% progress — never destroy and redraw the chart.

## 1.6 Corner Popover & 25ms Stagger
Anchor popovers and dropdown menus to the triggering button corner (transform-origin). Fade internal items in with a 25ms stagger after the shell opens halfway, glide a shared hover highlight pill with pointer movement, and FLIP-shift siblings smoothly on insert/remove.

## 1.7 Elastic Shared Tab Capsule
Share one active selection capsule across all tabs. On switch, lead with the front edge and trail with the rear edge so the pill stretches horizontally and compresses height by ~15% at peak velocity, then settles cleanly while panel content slides from the chosen tab side.

## 1.8 Orthogonal FLIP Layout Reorder
Animate grid-to-list switches, sorting, and insertions with First-Last-Invert-Play using transform only. Avoid diagonal collisions across grid rows and respect prefers-reduced-motion with a 150ms fade fallback.

## 2.1 Auto-Height Dynamic Island
Animate inline status pills and dynamic containers cleanly between varying widths and heights instead of snapping abruptly. Blur-fade outgoing content within the first 35% and bring incoming content in past 35% to eliminate double-text ghosting.

## 2.2 Morphing Action Button
Keep primary action state inside the button itself rather than spawning detached toasts: tactile press to scale(0.95), contract width into a circular spinner (width === height), then spring-expand into a confirmation pill with checkmark.

## 2.3 Stacked Toast Deck
Stack multiple toast notifications in depth (1.0 / 0.93 / 0.86 scale with stepped Y-offset and opacity) so they stay compact. On hover or tap, smoothly fan all cards into equal vertical spacing at full scale.

## 2.4 Tabular Odometer Counter
Lock numeric counters with font-variant-numeric: tabular-nums and animate each changed digit vertically inside an overflow-clipped slot with subtle per-digit stagger. Pair with 0ms optimistic updates and a brief horizontal shake on async rollback.

## 2.5 Calm AI Streaming & Thinking
Polish AI streaming UI by placing reasoning traces in a smooth auto-height container that collapses to one line once answering begins. Fade each word in smoothly with a 5px upward lift led by a breathing dot ●, never hijacking user scroll.

## 2.6 Directional Step Sheet
Keep multi-step onboarding or checkout inside one persistent sheet. Animate container height smoothly to match each step while outgoing content exits directionally (0–34%) and incoming content enters from the opposite side (44–100%).

## 3.1 Viscoelastic Island Split
Split a secondary live activity badge from a primary capsule using an SVG feGaussianBlur + alpha feColorMatrix goo filter on the silhouette layer only, rendering sharp foreground text/icons in an unfiltered layer directly above.

## 3.2 Elastic Velocity Slider
Tilt the floating slider readout dynamically from drag velocity (clamped to ±16deg). When dragging past 0% or 100%, apply rubber-band stretchX and squashY resistance to the track and spring smoothly back on release.

## 3.3 Magnetic Pull Button
Within a ~155px magnetic radius, pull the button frame smoothly toward the cursor via Gaussian falloff (~34% of delta) while pulling its inner label slightly further (+16%) for tactile depth. Keep hit bounds anchored to rest position.

## 3.4 Gaussian Magnification Dock
Scale dock icons continuously from horizontal pointer distance using a Gaussian curve (exp(-dx² / 92²)), lifting active icons gently along Y while letting flex layout shift adjacent icons smoothly aside.

## 3.5 Swipe-to-Action Tension Snap
Track list row swipe 1:1 with pointer. Show neutral gray under threshold; crossing the physical threshold triggers an unmistakable emerald color + spring scale pop. On release, collapse row height cleanly to 0 while siblings glide up.

## 3.6 Specular 3D Tilt Metal Card
Tilt hero cards in subtle 3D perspective (clamped to ±12deg) from pointer coordinates, paired with a low-contrast radial specular highlight and diagonal metallic reflection streak gliding smoothly across the surface.

## 4.1 Vernier Optical Ruler
Build a camera-style vernier ruler scrubber: keep a crisp accent needle centered, elongate and darken ticks near center via Gaussian falloff, fade both ruler edges with horizontal mask-image, and lock the readout above to tabular-nums.

## 4.2 Split-Flap Mechanical Display
Split each display character into upper and lower halves across a 2px hinge. Fold the outgoing top flap rotateX(0 to -90deg) with progressive shadow in the first 50%, then swing the incoming bottom flap rotateX(90 to 0deg) in the second 50%, staggered 85ms per cell.

## 4.3 3D Card Deck Shuffle
Stack 3 cards with stepped depth scale (1.0 / 0.93 / 0.86) and subtle alternating rotation. On shuffle, arc the front card right, drop its z-index behind the stack cleanly at 50% apex, and glide it into the back slot while remaining cards advance.

## 4.4 Floating Selection Toolbar
Measure the selected text range via getBoundingClientRect() and spring-pop a compact pill toolbar centered directly above it (scale 0.88→1.0 + 10px lift) without causing layout shift in surrounding copy.

## 4.5 Precision Rotary Dial
Arrange 60 crisp radial SVG ticks along a 270deg arc around a clean circular dial. Light ticks up to the current angle with an accent highlight at the leading edge, rotate an inner indicator dot in sync, and show a centered tabular-nums readout.

## 4.6 Variable Weight Typography Wave
Split a display word into per-character spans and continuously drive font-variation-settings "wght" (220→860), subtle vertical breathing, and luminance opacity via a sweeping Gaussian wave — zero neon glow.

## 5.1 WebGL2 Liquid Glass Lens
Build real optical liquid glass in WebGL2 instead of flat CSS blur: compute a rounded-box SDF and refract background UVs along its edge gradient with subtle RGB chromatic dispersion (1.12 / 1.00 / 0.88), dual directional Fresnel rim lighting, and a soft floating shadow.

## 5.2 Fluted Ribbed Glass Curtain
Render an architectural fluted ribbed glass pane in WebGL2: compute periodic cylindrical slope cos(fract(x / 22.0) * 2π) to slice horizontal refraction coordinates, blend subtle vertical frost taps, and add whisper-thin ridge specular glints.

## 5.3 Spatial Node-Graph Elastic Wire
Connect movable canvas nodes with cubic Bézier curves whose control handles remain strictly horizontal (dx = max(80, |x3 - x0| * 0.55)). Stream lightweight glowing signal pulses along B(u) with sin(uπ) fade at both ports.

## 5.4 Optical 7×7 Pixel Loupe
Build a Figma-style circular color loupe: sample a 7x7 pixel neighborhood around the pointer from the underlying canvas, draw crisp magnified cells with hairline grid dividers, frame the center pixel with ink+white strokes, and update a tabular Hex pill below.

## 5.5 VisionOS 3-Plane Depth Card
Create a 3-plane spatial card using perspective(900px) and transform-style: preserve-3d. Place base at translateZ(0), floating mid-layer orb at translateZ(34px) with offset cast shadow at 4px, and foreground typography at translateZ(56px).

## 5.6 Magnetic Dot-Matrix Field
Render a uniform Canvas dot lattice and compute Gaussian proximity to the pointer: gently push nearby dots radially outward along the unit vector while scaling radius and interpolating luminance into crisp sky blue.

## 6.1 Organic Harmonic Voice Wave
Draw a calm acoustic voice wave using 3 layered translucent sine strands with distinct phase speeds multiplied by a sin(uπ)^1.85 edge envelope so both ends rest cleanly at zero amplitude.

## 6.2 Crosshair Sparkline Scrub
Add stock-grade sparkline scrubbing: lock a dashed vertical hairline, glowing point, and floating tabular-nums readout pill directly onto the spline coordinate via smooth linear interpolation between adjacent samples.

## 6.3 Kinetic Text Scramble Decode
Decode headlines in fixed-width monospace character spans so layout never shifts horizontally. Resolve characters sequentially left-to-right from faint glyphs through a brief accent flash into crisp white targets.

## 6.4 Concentric Activity Rings
Animate concentric SVG progress rings via stroke-dashoffset with stroke-linecap="round", subtle stagger between inner and outer rings, and a centered tabular-nums percentage counter.

## 6.5 Spring Ink Calligraphic Stroke
Reveal hand-drawn vector paths via stroke-dashoffset over a subtle architectural ghost line, tracking a living accent nib dot continuously at path.getPointAtLength(totalLength * progress).

## 6.6 Live Waveform Audio Scrubber
Build an audio waveform scrubber where played bars shift smoothly from muted charcoal to crisp white behind a glowing playhead needle, adding gentle local Gaussian height resonance right under the active playhead.

## 7.1 Command Palette Breadcrumb Drill
Keep command-palette sub-menus inside one persistent container: smoothly grow a header breadcrumb pill while adapting container height and sliding outgoing/incoming lists directionally with anti-ghosting fade windows.

## 7.2 Safe-Triangle Submenu Intent
Implement macOS/Radix safe-triangle hover intent for nested menus: build a triangle from the pointer origin to the submenu top-left and bottom-left corners, keeping the submenu open while moving diagonally inside it.

## 7.3 Snap-to-Grid Alignment Guides
On canvas drag, snap moving blocks onto sibling edges or centers within an 8px threshold and fade in crisp 1.5px accent alignment guides plus a compact pixel-distance pill only while snapped.

## 7.4 Elastic Pull-to-Refresh Droplet
Stretch a top-edge liquid droplet tether via SVG goo filter as the user pulls down to refresh; past the release threshold, cleanly detach into a rotating spinner ring and spring the list smoothly back.

## 7.5 Multi-Select Marquee Lasso
Render a translucent accent selection marquee from drag origin to pointer; evaluate axis-aligned bounding-box intersection every frame to highlight touched items and spring-pop selection checkmarks.

## 7.6 Resizable Split-Pane Divider
Widen a 2px split-pane hairline into a luminous focus grip pill on hover/drag and update pane width directly with zero CSS width transition so resizing feels 1:1 instantaneous.

## 8.1 Dieter Rams Physical Toggle
Craft a Dieter Rams / Braun tactile switch using layered inset trough shadows, a convex dimpled thumb sliding with subtle spring overshoot, and an adjacent recessed pinhole LED illuminating past midpoint.

## 8.2 Nothing 17×17 Glyph LED Matrix
Render a circular 17x17 micro-LED matrix over a recessed matte bezel. Keep unlit LEDs at 6% subtle gray; draw lit LEDs with both a crisp bright core and a wider low-opacity glass diffuser halation ring.

## 8.3 Mechanical Keycap Press Matrix
Seat sculpted keycaps inside dark wells: on press, translateY down 5.5px and scale(0.96), compress bottom drop shadow height, soften top bevel highlight, and softly illuminate the key legend with accent backlight.

## 8.4 Spring Detent Rotary Encoder
Build a Teenage Engineering-style segmented rotary encoder that snaps across discrete angular detents with subtle spring overshoot while illuminating active perimeter detent dots.

## 8.5 Braun Analog Inertia Gauge
Drive a pivoted analog needle across a 24-tick minimalist semicircle scale using an under-damped spring curve so fast target changes exhibit realistic subtle mechanical needle overshoot.

## 8.6 Biometric Aperture Lock Morph
Morph a rounded-square biometric scanner frame smoothly into a circle (rx 34→68) after a gentle scan beam sweep, fill an outer verification ring, and draw an emerald checkmark via stroke-dashoffset.

## 9.1 OpenAI Voice Fluid Orb
Build an organic AI voice orb in WebGL2 instead of a static pulsing circle: layer 3 phase-shifted trigonometric fluid octaves inside a soft circular SDF mask, modulate internal cloud turbulence and radius breathing with live voice energy, and pull the specular core smoothly toward pointer input.

## 9.2 Thinking Trace Seamless Fold
Design an AI reasoning trace accordion that never snaps layout: sweep a low-contrast specular shimmer across "Thinking..." while streaming stepped thoughts inside a clipped container, then collapse height smoothly to a compact summary pill as the final answer fades in below.

## 9.3 Artifact Canvas FLIP Split
Transition from an inline AI chat artifact card to a side-by-side workspace using FLIP continuity: compress the chat column smoothly to 42% while expanding the clicked preview card directly into the right-hand editable Canvas panel with shared header and live code/preview chrome.

## 9.4 Cursor Inline Diff Stream
Animate AI inline code diffs with tactile clarity: dim removed lines in translucent crimson, sweep newly proposed emerald lines left-to-right with a soft scan highlight, and collapse deleted lines smoothly when Accept ⌘⏎ triggers so surrounding code never jumps.

## 9.5 Multi-Agent Swarm Topology
Visualize multi-agent orchestration as a living calm graph: dispatch luminous token packets from a Coordinator node along horizontal cubic Bézier splines to parallel Specialist agents, fill their radial progress rings smoothly, and converge synthesized outputs into a verified Shipped node.

## 9.6 Generative UI Tool-Call Morph
Morph an AI tool-call pill (e.g. get_forecast("Tokyo")) seamlessly into a rich Generative UI widget card in place: expand width, height, and border-radius smoothly with spring easing, cross-fade out the monospace tool badge inside the first 30%, and reveal the live interactive card past 50%.