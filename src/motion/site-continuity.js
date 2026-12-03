/* ================= Site-Level Continuity Motion Engine (Dogfooding Studies 1.1, 1.6, 1.7, 2.1) =================
 * Applies Continuity●'s own physical motion laws directly to the website shell:
 *   - 1.7 Shared Spring Pill: interruptible elastic capsule indicator across all tab bars & nav rails
 *   - 1.1 FLIP Flight Portal: shared-element launch from 6×6 Matrix tile directly into the Live Studio stage
 *   - 1.1 FLIP Grid Reflow: smooth spring reflow when filtering the 6×6 Matrix via the Dynamic Island
 *   - 1.6 Origin-Anchored Modal: calculates exact button anchor vector so Skill modal springs from the trigger
 */

const SPRING_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

/**
 * 1.7 Elastic Shared-Element Pill for any horizontal or vertical tab / nav group.
 */
export function attachSharedPill(container, {
  itemSelector,
  activeSelector,
  axis = 'x',
  pillClass = 'shared-spring-pill',
  inset = 0,
} = {}) {
  if (!container) return { update: () => {}, destroy: () => {} };

  let pill = container.querySelector(`:scope > .${pillClass}`);
  if (!pill) {
    pill = document.createElement('span');
    pill.className = pillClass;
    pill.setAttribute('aria-hidden', 'true');
    container.prepend(pill);
  }

  let prevRect = null;
  let stretchAnim = null;

  function measureRelative(el) {
    const cRect = container.getBoundingClientRect();
    const eRect = el.getBoundingClientRect();
    return {
      x: eRect.left - cRect.left + container.scrollLeft + inset,
      y: eRect.top - cRect.top + container.scrollTop + inset,
      w: Math.max(0, eRect.width - inset * 2),
      h: Math.max(0, eRect.height - inset * 2),
    };
  }

  function update({ immediate = false } = {}) {
    const activeEl = container.querySelector(activeSelector || `${itemSelector}.active`);
    if (!activeEl) {
      pill.style.opacity = '0';
      prevRect = null;
      return;
    }

    const r = measureRelative(activeEl);
    if (r.w <= 0 || r.h <= 0) return;

    if (immediate || !prevRect) {
      pill.style.transition = 'none';
      pill.style.width = `${r.w}px`;
      pill.style.height = `${r.h}px`;
      pill.style.transform = `translate3d(${r.x}px, ${r.y}px, 0)`;
      pill.style.opacity = '1';
      void pill.offsetWidth; // flush layout once
      pill.style.transition = '';
    } else {
      const dist = axis === 'y' ? Math.abs(r.y - prevRect.y) : Math.abs(r.x - prevRect.x);
      pill.style.width = `${r.w}px`;
      pill.style.height = `${r.h}px`;
      pill.style.transform = `translate3d(${r.x}px, ${r.y}px, 0)`;
      pill.style.opacity = '1';

      // Subtle elastic leading-edge stretch when gliding across tabs
      if (dist > 18 && typeof pill.animate === 'function') {
        if (stretchAnim) stretchAnim.cancel();
        const stretch = Math.min(1.13, 1 + dist / 1400);
        const squash = 1 / Math.sqrt(stretch);
        const midScale = axis === 'y'
          ? `scaleX(${squash.toFixed(3)}) scaleY(${stretch.toFixed(3)})`
          : `scaleX(${stretch.toFixed(3)}) scaleY(${squash.toFixed(3)})`;
        stretchAnim = pill.animate([
          { transform: `translate3d(${prevRect.x}px, ${prevRect.y}px, 0) scale(1, 1)` },
          { transform: `translate3d(${(prevRect.x + r.x) * 0.5}px, ${(prevRect.y + r.y) * 0.5}px, 0) ${midScale}`, offset: 0.42 },
          { transform: `translate3d(${r.x}px, ${r.y}px, 0) scale(1, 1)` },
        ], {
          duration: 340,
          easing: SPRING_EASE,
        });
      }
    }

    prevRect = r;
  }

  const ro = typeof ResizeObserver === 'function'
    ? new ResizeObserver(() => update({ immediate: true }))
    : null;
  if (ro) ro.observe(container);

  requestAnimationFrame(() => update({ immediate: true }));

  return {
    update,
    destroy() {
      if (ro) ro.disconnect();
      if (stretchAnim) stretchAnim.cancel();
    },
  };
}

/**
 * 1.1 True FLIP Grid Reflow for filtering tiles inside the 6×6 Matrix.
 */
export function runFlipGridReflow(gridEl, mutateVisibilityFn) {
  if (!gridEl) {
    mutateVisibilityFn();
    return;
  }
  const tiles = Array.from(gridEl.querySelectorAll('.wall-tile'));
  const firstRects = new Map();
  tiles.forEach((tile) => {
    if (!tile.classList.contains('is-filtered-out')) {
      firstRects.set(tile, tile.getBoundingClientRect());
    }
  });

  mutateVisibilityFn();

  const visibleNow = tiles.filter((t) => !t.classList.contains('is-filtered-out'));
  visibleNow.forEach((tile, idx) => {
    const last = tile.getBoundingClientRect();
    const first = firstRects.get(tile);
    if (first) {
      const dx = first.left - last.left;
      const dy = first.top - last.top;
      const sx = first.width > 0 ? first.width / Math.max(1, last.width) : 1;
      const sy = first.height > 0 ? first.height / Math.max(1, last.height) : 1;
      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5 || Math.abs(sx - 1) > 0.01) {
        tile.animate([
          { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})` },
          { transform: 'translate3d(0, 0, 0) scale(1, 1)' },
        ], {
          duration: 420,
          easing: SPRING_EASE,
        });
      }
    } else {
      tile.animate([
        { opacity: 0, transform: 'translate3d(0, 14px, 0) scale(0.92)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
      ], {
        duration: 360,
        delay: Math.min(idx * 18, 180),
        easing: SPRING_EASE,
        fill: 'backwards',
      });
    }
  });
}

/**
 * 1.1 Shared-Element FLIP Flight Portal from a clicked 6×6 Matrix tile straight into #studio-card.
 */
export function flyTileToStudio({
  tileEl,
  pattern,
  isZh,
  onMountTarget,
  onDismissOverlay,
}) {
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!tileEl || reduced) {
    onDismissOverlay();
    onMountTarget();
    return;
  }

  const first = tileEl.getBoundingClientRect();
  const isDark = pattern?.theme === 'dark';

  // Build floating optical FLIP flight card matching the clicked specimen
  const portal = document.createElement('div');
  portal.className = `flip-flight-portal ${isDark ? 'is-dark' : 'is-light'}`;
  portal.style.left = `${first.left}px`;
  portal.style.top = `${first.top}px`;
  portal.style.width = `${first.width}px`;
  portal.style.height = `${first.height}px`;
  portal.innerHTML = `
    <div class="flip-flight-badge">
      <span class="flip-flight-dot"></span>
      <span>${pattern.id} · ${isZh && pattern.titleZh ? pattern.titleZh : pattern.title}</span>
    </div>
    <div class="flip-flight-sheen"></div>
  `;
  document.body.appendChild(portal);

  // Mount target study immediately & scroll Studio cleanly into viewport
  onMountTarget();
  const studioCard = document.getElementById('studio-card');
  if (studioCard) {
    studioCard.scrollIntoView({ behavior: 'instant', block: 'center' });
    studioCard.style.opacity = '0';
  }

  // Trigger Matrix depth-recede dismissal
  onDismissOverlay();

  requestAnimationFrame(() => {
    const targetRect = studioCard ? studioCard.getBoundingClientRect() : {
      left: window.innerWidth * 0.22,
      top: 120,
      width: Math.min(960, window.innerWidth * 0.68),
      height: 540,
    };

    const dx = targetRect.left - first.left;
    const dy = targetRect.top - first.top;
    const sx = targetRect.width / Math.max(1, first.width);
    const sy = targetRect.height / Math.max(1, first.height);

    // Animate FLIP portal on GPU transform-origin top-left from tile rect -> Studio stage rect
    const flight = portal.animate([
      {
        transform: 'translate3d(0, 0, 0) scale(1, 1)',
        borderRadius: '15px',
        opacity: 1,
      },
      {
        transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`,
        borderRadius: '26px',
        opacity: 0.96,
      },
    ], {
      duration: 460,
      easing: SPRING_EASE,
      fill: 'forwards',
    });

    // Cross-fade the real live Studio card in seamlessly during the final 35% of flight
    setTimeout(() => {
      if (studioCard) {
        studioCard.style.transition = 'opacity 220ms ease-out';
        studioCard.style.opacity = '1';
      }
      portal.animate([{ opacity: 0.96 }, { opacity: 0 }], {
        duration: 180,
        easing: 'ease-out',
        fill: 'forwards',
      });
    }, 300);

    flight.onfinish = () => {
      setTimeout(() => {
        portal.remove();
        if (studioCard) {
          studioCard.style.transition = '';
          studioCard.style.opacity = '';
        }
      }, 160);
    };
  });
}

/**
 * 1.6 Origin-Anchored Elastic Modal positioning vector (springs directly out of trigger button).
 */
export function setModalAnchorFromEvent(shellEl, triggerEl) {
  if (!shellEl) return;
  if (!triggerEl || typeof triggerEl.getBoundingClientRect !== 'function') {
    shellEl.style.setProperty('--anchor-dx', '0px');
    shellEl.style.setProperty('--anchor-dy', '16px');
    return;
  }
  const t = triggerEl.getBoundingClientRect();
  const cx = window.innerWidth * 0.5;
  const cy = window.innerHeight * 0.5;
  const tx = t.left + t.width * 0.5;
  const ty = t.top + t.height * 0.5;
  // Clamp travel vector so the elastic launch feels crisp and grounded, never flying off-screen
  const dx = Math.max(-340, Math.min(340, (tx - cx) * 0.55));
  const dy = Math.max(-260, Math.min(260, (ty - cy) * 0.55));
  shellEl.style.setProperty('--anchor-dx', `${Math.round(dx)}px`);
  shellEl.style.setProperty('--anchor-dy', `${Math.round(dy)}px`);
}
