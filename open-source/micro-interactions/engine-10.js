import { clamp } from './math.js';
import { RK4Spring } from './physics-core.js';

const DUR = 6.0;

export const DEMOS_10 = {
  // 10.1 Structured Output (Topinspo Vocabulary) — Chatty prose vs interactive typed entity card
  '10.1'(el) {
    el.style.background = '#F6F6F6';
    const wrap = document.createElement('div');
    wrap.style.cssText = 'width:100%;height:100%;display:flex;align-items:center;justify-content:center;padding:28px;box-sizing:border-box;font-family:"Inter",-apple-system,sans-serif;';

    const prose = document.createElement('div');
    prose.style.cssText = 'width:400px;font-size:14.5px;line-height:1.7;color:#5F5F67;display:none;';
    prose.innerHTML = 'Sure! I found the meeting in your note: <strong style="color:#111113">Design Review</strong> is scheduled for <strong style="color:#111113">Thu 2:00 PM</strong> in <strong style="color:#111113">Room 4B</strong> with 4 guests. Would you like me to add this to your calendar?';

    const card = document.createElement('div');
    card.style.cssText = `
      width:392px;border-radius:22px;background:#FFFFFF;padding:22px 24px;
      box-shadow:0 24px 56px -22px rgba(17,17,19,0.14);
      display:flex;flex-direction:column;gap:18px;
    `;
    card.innerHTML = `
      <div style="display:flex;align-items:center;gap:16px">
        <div style="width:52px;height:52px;border-radius:14px;background:#F2F2F5;display:flex;flex-direction:column;align-items:center;justify-content:center;flex-shrink:0">
          <span style="font-size:11px;font-weight:600;color:#5F5F67">DEC</span>
          <span style="font-size:20px;font-weight:700;color:#111113;line-height:1.1;font-variant-numeric:tabular-nums">03</span>
        </div>
        <div style="min-width:0">
          <div style="font-size:17px;font-weight:600;color:#111113;letter-spacing:-0.02em">Design Review</div>
          <div style="font-size:13.5px;color:#5F5F67;margin-top:3px">Thu 14:00  Room 4B  4 guests</div>
        </div>
      </div>
      <button type="button" id="so-cta" style="height:44px;border-radius:999px;border:none;background:#111113;color:#FFFFFF;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;transition:transform 150ms cubic-bezier(0.23,1,0.32,1),background-color 180ms ease">Add to calendar</button>
    `;

    wrap.append(prose, card);
    el.appendChild(wrap);

    const cta = card.querySelector('#so-cta');
    let userAdded = null;
    const sc = new RK4Spring(1, { stiffness: 360, damping: 24 });

    cta.addEventListener('pointerdown', () => sc.setTarget(0.96));
    const onUp = () => sc.setTarget(1);
    window.addEventListener('pointerup', onUp);
    cta.addEventListener('click', () => {
      userAdded = !(userAdded !== null ? userAdded : false);
    });

    return {
      tick(T, mode = 'after') {
        if (mode === 'before') {
          prose.style.display = 'block';
          card.style.display = 'none';
          return;
        }
        prose.style.display = 'none';
        card.style.display = 'flex';
        const autoAdded = (T % DUR) > 3.2;
        const added = userAdded !== null ? userAdded : autoAdded;
        sc.step(0.016);
        cta.style.transform = `scale(${sc.value.toFixed(4)})`;
        cta.style.background = added ? '#16A34A' : '#111113';
        cta.textContent = added ? 'Added to calendar' : 'Add to calendar';
      },
      destroy() { window.removeEventListener('pointerup', onUp); },
    };
  },

  // 10.2 Approval Gate + Hold to Confirm (Topinspo Vocabulary + Emil Design Eng clip-path hold)
  '10.2'(el) {
    el.style.background = '#F6F6F6';
    const wrap = document.createElement('div');
    wrap.style.cssText = 'width:100%;height:100%;display:flex;align-items:center;justify-content:center;padding:28px;box-sizing:border-box;user-select:none;font-family:"Inter",-apple-system,sans-serif;';

    const sheet = document.createElement('div');
    sheet.style.cssText = 'width:388px;border-radius:22px;background:#FFFFFF;padding:24px;box-shadow:0 24px 56px -22px rgba(17,17,19,0.14);display:flex;flex-direction:column;gap:18px;';
    sheet.innerHTML = `
      <div>
        <div style="font-size:17px;font-weight:600;color:#111113;letter-spacing:-0.02em">Deploy production build</div>
        <div style="font-size:13.5px;color:#5F5F67;margin-top:5px">Replaces live traffic across 14 edge regions</div>
      </div>
      <button type="button" id="hold-btn" style="position:relative;height:48px;border-radius:999px;border:none;background:#EFEFF3;color:#111113;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;overflow:hidden;touch-action:none">
        <span style="position:relative;z-index:1">Hold to deploy</span>
        <span id="hold-fill" style="position:absolute;inset:0;background:#111113;color:#FFFFFF;display:flex;align-items:center;justify-content:center;z-index:2;clip-path:inset(0 100% 0 0)">Hold to deploy</span>
      </button>
    `;
    wrap.appendChild(sheet);
    el.appendChild(wrap);

    const btn = sheet.querySelector('#hold-btn');
    const fill = sheet.querySelector('#hold-fill');
    let holding = false;
    let userProgress = 0;
    let userDone = false;
    let userTouched = false;
    const sc = new RK4Spring(1, { stiffness: 380, damping: 24 });

    btn.addEventListener('pointerdown', (e) => {
      userTouched = true;
      if (userDone) {
        userDone = false;
        userProgress = 0;
        return;
      }
      holding = true;
      btn.setPointerCapture(e.pointerId);
      sc.setTarget(0.97);
    });
    const endHold = () => { holding = false; sc.setTarget(1); };
    btn.addEventListener('pointerup', endHold);
    btn.addEventListener('pointercancel', endHold);

    return {
      tick(T, mode = 'after') {
        let p = 0;
        let done = false;

        if (userTouched) {
          if (holding && !userDone) {
            userProgress = clamp(userProgress + 0.016 / 1.15, 0, 1);
            if (userProgress >= 1) { userDone = true; holding = false; sc.setTarget(1); }
          } else if (!userDone) {
            userProgress = Math.max(0, userProgress - 0.016 * 3.8);
          }
          p = userDone ? 1 : userProgress;
          done = userDone;
        } else {
          const t = T % DUR;
          if (t < 1.2) p = 0;
          else if (t < 2.8) p = (t - 1.2) / 1.6;
          else if (t < 4.8) { p = 1; done = true; }
          else p = 0;
        }

        if (mode === 'before') {
          sc.snap(1);
          fill.style.clipPath = done ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)';
        } else {
          sc.step(0.016);
          fill.style.clipPath = `inset(0 ${((1 - p) * 100).toFixed(1)}% 0 0)`;
        }
        btn.style.transform = `scale(${sc.value.toFixed(4)})`;
        fill.style.background = done ? '#16A34A' : '#111113';
        fill.textContent = done ? 'Deployed' : 'Hold to deploy';
      },
      destroy() {},
    };
  },

  // 10.3 Citation Pill + Origin-Aware Popover (Topinspo Vocabulary)
  '10.3'(el) {
    el.style.background = '#F6F6F6';
    const wrap = document.createElement('div');
    wrap.style.cssText = 'width:100%;height:100%;display:flex;align-items:center;justify-content:center;padding:28px;box-sizing:border-box;font-family:"Inter",-apple-system,sans-serif;';

    const box = document.createElement('div');
    box.style.cssText = 'position:relative;width:430px;font-size:15.5px;line-height:1.75;color:#111113;';
    box.innerHTML = `
      Real liquid glass bends high-contrast light along a steep beveled lip
      <button type="button" class="cite-pill" data-c="0" style="display:inline-flex;align-items:center;justify-content:center;height:24px;padding:0 9px;margin:0 3px;border-radius:999px;border:none;background:#E5E5EC;color:#111113;font-family:inherit;font-size:12px;font-weight:600;cursor:pointer;vertical-align:1px">1</button>
      and keeps the center crystal clear while separating RGB wavelengths at the rim
      <button type="button" class="cite-pill" data-c="1" style="display:inline-flex;align-items:center;justify-content:center;height:24px;padding:0 9px;margin:0 3px;border-radius:999px;border:none;background:#E5E5EC;color:#111113;font-family:inherit;font-size:12px;font-weight:600;cursor:pointer;vertical-align:1px">2</button>.
      <div id="cite-pop" style="position:absolute;left:0;right:0;top:-92px;border-radius:16px;background:#FFFFFF;padding:14px 16px;box-shadow:0 22px 48px -16px rgba(17,17,19,0.18);pointer-events:none;transform-origin:bottom center;will-change:transform,opacity">
        <div id="cite-src" style="font-size:12.5px;font-weight:600;color:#111113"></div>
        <div id="cite-quote" style="font-size:13px;line-height:1.5;color:#5F5F67;margin-top:4px"></div>
      </div>
    `;
    wrap.appendChild(box);
    el.appendChild(wrap);

    const SOURCES = [
      { src: 'Snell Optical Bevel Spec', quote: 'IOR 1.46 boundary normal bends background coordinates inside a 19px bevel lip.' },
      { src: 'Cauchy Chromatic Dispersion', quote: 'Sampling R, G, B at offset refractive vectors creates edge-only prism separation.' },
    ];
    const pop = box.querySelector('#cite-pop');
    const srcEl = box.querySelector('#cite-src');
    const quoteEl = box.querySelector('#cite-quote');
    const pills = [...box.querySelectorAll('.cite-pill')];

    let userCite = null;
    const sv = new RK4Spring(0, { stiffness: 320, damping: 26 });

    pills.forEach((p) => {
      const idx = Number(p.dataset.c);
      p.addEventListener('pointerenter', () => { userCite = idx; });
      p.addEventListener('click', () => { userCite = userCite === idx ? -1 : idx; });
    });

    return {
      tick(T, mode = 'after') {
        const t = T % DUR;
        const autoCite = t < 1.0 ? -1 : (t < 3.4 ? 0 : (t < 5.2 ? 1 : -1));
        const active = userCite !== null ? userCite : autoCite;
        const open = active >= 0;

        if (open) {
          srcEl.textContent = SOURCES[active].src;
          quoteEl.textContent = SOURCES[active].quote;
        }
        pills.forEach((p, i) => {
          const isOn = i === active;
          p.style.background = isOn ? '#111113' : '#E5E5EC';
          p.style.color = isOn ? '#FFFFFF' : '#111113';
        });

        if (mode === 'before') sv.snap(open ? 1 : 0);
        else { sv.setTarget(open ? 1 : 0); sv.step(0.016); }

        pop.style.opacity = `${clamp(sv.value, 0, 1).toFixed(3)}`;
        pop.style.transform = `translate3d(0, ${((1 - sv.value) * 8).toFixed(1)}px, 0) scale(${(0.95 + 0.05 * sv.value).toFixed(4)})`;
      },
      destroy() {},
    };
  },

  // 10.4 Prompt Composer + Context Chips & Slash Command (Topinspo Vocabulary)
  '10.4'(el) {
    el.style.background = '#F6F6F6';
    const wrap = document.createElement('div');
    wrap.style.cssText = 'width:100%;height:100%;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;font-family:"Inter",-apple-system,sans-serif;';

    const shell = document.createElement('div');
    shell.style.cssText = 'position:relative;width:420px;display:flex;flex-direction:column;gap:10px;';

    const menu = document.createElement('div');
    menu.style.cssText = 'border-radius:16px;background:#FFFFFF;padding:8px;box-shadow:0 20px 48px -18px rgba(17,17,19,0.16);display:flex;gap:6px;will-change:transform,opacity;';
    const COMMANDS = ['Audit contrast', 'Extract tokens', 'Refine motion'];

    const composer = document.createElement('div');
    composer.style.cssText = 'border-radius:20px;background:#FFFFFF;padding:16px;box-shadow:0 22px 54px -20px rgba(17,17,19,0.14);display:flex;flex-direction:column;gap:12px;';

    const chipsRow = document.createElement('div');
    chipsRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;min-height:28px;';
    const inputLine = document.createElement('div');
    inputLine.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:10px;';
    const textPreview = document.createElement('span');
    textPreview.style.cssText = 'font-size:14.5px;color:#111113;';
    const slashBtn = document.createElement('button');
    slashBtn.type = 'button';
    slashBtn.textContent = '/ Command';
    slashBtn.style.cssText = 'height:34px;padding:0 12px;border-radius:999px;border:none;background:#EFEFF3;color:#111113;font-family:inherit;font-size:12.5px;font-weight:600;cursor:pointer;';

    inputLine.append(textPreview, slashBtn);
    composer.append(chipsRow, inputLine);
    shell.append(menu, composer);
    wrap.appendChild(shell);
    el.appendChild(wrap);

    let activeChips = ['lens.glsl', 'tokens.css'];
    let menuOpen = null;
    let activePrompt = 'Tighten spacing and remove borders';
    const sm = new RK4Spring(0, { stiffness: 320, damping: 26 });

    const renderChips = () => {
      chipsRow.innerHTML = '';
      activeChips.forEach((name) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = `${name} ×`;
        b.style.cssText = 'height:28px;padding:0 11px;border-radius:999px;border:none;background:#F2F2F5;color:#111113;font-family:inherit;font-size:12.5px;font-weight:500;cursor:pointer;';
        b.addEventListener('click', () => {
          activeChips = activeChips.filter((c) => c !== name);
          if (!activeChips.length) activeChips = ['lens.glsl', 'tokens.css'];
          renderChips();
        });
        chipsRow.appendChild(b);
      });
    };
    renderChips();

    COMMANDS.forEach((cmd) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = cmd;
      b.style.cssText = 'flex:1;height:36px;border-radius:10px;border:none;background:#F6F6F6;color:#111113;font-family:inherit;font-size:12.5px;font-weight:500;cursor:pointer;';
      b.addEventListener('click', () => {
        activePrompt = cmd;
        menuOpen = false;
      });
      menu.appendChild(b);
    });

    slashBtn.addEventListener('click', () => {
      menuOpen = !(menuOpen !== null ? menuOpen : sm.value > 0.5);
    });

    return {
      tick(T, mode = 'after') {
        const autoOpen = (T % DUR) > 1.6 && (T % DUR) < 4.4;
        const open = menuOpen !== null ? menuOpen : autoOpen;
        textPreview.textContent = open ? '/' : activePrompt;
        if (mode === 'before') sm.snap(open ? 1 : 0);
        else { sm.setTarget(open ? 1 : 0); sm.step(0.016); }
        menu.style.opacity = `${clamp(sm.value, 0, 1).toFixed(3)}`;
        menu.style.transform = `translate3d(0, ${((1 - sm.value) * 10).toFixed(1)}px, 0) scale(${(0.96 + 0.04 * sm.value).toFixed(4)})`;
        menu.style.pointerEvents = open ? 'auto' : 'none';
      },
      destroy() {},
    };
  },

  // 10.5 Response Versions (Topinspo Vocabulary) — In-place version switch with zero height jump
  '10.5'(el) {
    el.style.background = '#F6F6F6';
    const wrap = document.createElement('div');
    wrap.style.cssText = 'width:100%;height:100%;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;font-family:"Inter",-apple-system,sans-serif;';

    const card = document.createElement('div');
    card.style.cssText = 'width:416px;border-radius:22px;background:#FFFFFF;padding:22px 24px;box-shadow:0 24px 56px -22px rgba(17,17,19,0.14);display:flex;flex-direction:column;gap:16px;';

    const bar = document.createElement('div');
    bar.style.cssText = 'display:flex;align-items:center;justify-content:space-between;';
    bar.innerHTML = '<span style="font-size:13.5px;font-weight:600;color:#111113">Response version</span><div id="rv-tabs" style="display:flex;gap:4px"></div>';

    const copy = document.createElement('p');
    copy.style.cssText = 'margin:0;font-size:14.5px;line-height:1.65;color:#111113;min-height:74px;transition:opacity 180ms ease;';

    card.append(bar, copy);
    wrap.appendChild(card);
    el.appendChild(wrap);

    const VERSIONS = [
      { label: '1', text: 'Ship the borderless porcelain gallery with bare 16:9 films and plain-text navigation.' },
      { label: '2', text: 'Remove all card borders, status dots, and nested frames so the films sit directly on #F6F6F6 with asymmetrical scale contrast.' },
      { label: '3', text: 'Replace decorative chrome with generous negative space, seamless cinema handoff, and RK4 spring interaction physics.' },
    ];

    const tabsEl = bar.querySelector('#rv-tabs');
    let userVer = null;
    let shown = -1;

    const btns = VERSIONS.map((v, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = v.label;
      b.style.cssText = 'width:32px;height:32px;border-radius:999px;border:none;font-family:inherit;font-size:13px;font-weight:600;cursor:pointer;font-variant-numeric:tabular-nums;';
      b.addEventListener('click', () => { userVer = i; });
      tabsEl.appendChild(b);
      return b;
    });

    return {
      tick(T, mode = 'after') {
        const auto = Math.floor(((T % DUR) / DUR) * VERSIONS.length) % VERSIONS.length;
        const idx = userVer !== null ? userVer : auto;
        if (idx !== shown) {
          shown = idx;
          if (mode !== 'before') {
            copy.style.opacity = '0.25';
            requestAnimationFrame(() => {
              copy.textContent = VERSIONS[idx].text;
              copy.style.opacity = '1';
            });
          } else {
            copy.textContent = VERSIONS[idx].text;
            copy.style.opacity = '1';
          }
          btns.forEach((b, i) => {
            b.style.background = i === idx ? '#111113' : '#F2F2F5';
            b.style.color = i === idx ? '#FFFFFF' : '#5F5F67';
          });
        }
      },
      destroy() {},
    };
  },

  // 10.6 Ghost Text Completion (Topinspo Vocabulary) — Click Tab or press Tab key to accept inline
  '10.6'(el) {
    el.style.background = '#F6F6F6';
    const wrap = document.createElement('div');
    wrap.style.cssText = 'width:100%;height:100%;display:flex;align-items:center;justify-content:center;padding:28px;box-sizing:border-box;font-family:"Inter",-apple-system,sans-serif;';

    const box = document.createElement('div');
    box.style.cssText = 'width:430px;border-radius:20px;background:#FFFFFF;padding:22px 24px;box-shadow:0 24px 56px -22px rgba(17,17,19,0.14);display:flex;flex-direction:column;gap:16px;';

    const line = document.createElement('div');
    line.style.cssText = 'font-size:16px;line-height:1.6;min-height:54px;letter-spacing:-0.015em;';
    const typed = document.createElement('span');
    typed.style.cssText = 'color:#111113;font-weight:500;';
    const ghost = document.createElement('span');
    ghost.style.cssText = 'color:#9B9BA4;transition:color 180ms ease;';
    line.append(typed, ghost);

    const foot = document.createElement('div');
    foot.style.cssText = 'display:flex;justify-content:space-between;align-items:center;';
    const hint = document.createElement('span');
    hint.style.cssText = 'font-size:13px;color:#5F5F67;';
    hint.textContent = 'Inline completion';
    const acceptBtn = document.createElement('button');
    acceptBtn.type = 'button';
    acceptBtn.textContent = 'Tab to accept';
    acceptBtn.style.cssText = 'height:36px;padding:0 14px;border-radius:999px;border:none;background:#111113;color:#FFFFFF;font-family:inherit;font-size:13px;font-weight:600;cursor:pointer;';
    foot.append(hint, acceptBtn);

    box.append(line, foot);
    wrap.appendChild(box);
    el.appendChild(wrap);

    const BASE_TXT = 'Replace decorative borders with ';
    const GHOST_TXT = 'generous whitespace and optical depth.';
    let userAccepted = null;

    acceptBtn.addEventListener('click', () => {
      userAccepted = !(userAccepted !== null ? userAccepted : false);
    });

    return {
      tick(T, mode = 'after') {
        const t = T % DUR;
        const autoAccepted = t > 3.2;
        const accepted = userAccepted !== null ? userAccepted : autoAccepted;
        if (accepted) {
          typed.textContent = BASE_TXT + GHOST_TXT;
          ghost.textContent = '';
          acceptBtn.textContent = 'Reset';
          acceptBtn.style.background = '#EFEFF3';
          acceptBtn.style.color = '#111113';
        } else {
          const chars = mode === 'before' ? BASE_TXT.length : Math.min(BASE_TXT.length, Math.floor((t / 1.8) * BASE_TXT.length));
          typed.textContent = userAccepted === false ? BASE_TXT : BASE_TXT.slice(0, Math.max(8, chars));
          ghost.textContent = GHOST_TXT;
          acceptBtn.textContent = 'Tab to accept';
          acceptBtn.style.background = '#111113';
          acceptBtn.style.color = '#FFFFFF';
        }
      },
      destroy() {},
    };
  },

  // 10.7 OTP Input with RK4 Shake / Unlock (Topinspo Vocabulary)
  '10.7'(el) {
    el.style.background = '#F6F6F6';
    const wrap = document.createElement('div');
    wrap.style.cssText = 'width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;user-select:none;font-family:"Inter",-apple-system,sans-serif;';

    const row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:10px;will-change:transform;';
    const cells = Array.from({ length: 6 }, () => {
      const c = document.createElement('div');
      c.style.cssText = 'width:48px;height:58px;border-radius:14px;background:#FFFFFF;box-shadow:0 12px 28px -12px rgba(17,17,19,0.14);display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:600;color:#111113;font-variant-numeric:tabular-nums;transition:background-color 160ms ease,color 160ms ease;';
      row.appendChild(c);
      return c;
    });

    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex;gap:10px;';
    const okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.textContent = 'Test valid';
    okBtn.style.cssText = 'height:38px;padding:0 16px;border-radius:999px;border:none;background:#111113;color:#FFFFFF;font-family:inherit;font-size:13px;font-weight:600;cursor:pointer;';
    const errBtn = document.createElement('button');
    errBtn.type = 'button';
    errBtn.textContent = 'Test invalid';
    errBtn.style.cssText = 'height:38px;padding:0 16px;border-radius:999px;border:none;background:#E9E9EE;color:#111113;font-family:inherit;font-size:13px;font-weight:600;cursor:pointer;';
    actions.append(okBtn, errBtn);

    wrap.append(row, actions);
    el.appendChild(wrap);

    const sx = new RK4Spring(0, { stiffness: 520, damping: 14 });
    let userState = null; // null | 'valid' | 'invalid'
    let lastAutoPhase = -1;

    okBtn.addEventListener('click', () => { userState = 'valid'; sx.snap(0); });
    errBtn.addEventListener('click', () => { userState = 'invalid'; sx.impulse(560); });

    return {
      tick(T, mode = 'after') {
        const t = T % DUR;
        let state = userState;
        let digits = '482910';

        if (!state) {
          if (t < 2.2) {
            const count = Math.floor((t / 2.0) * 6);
            digits = '482910'.slice(0, count);
            state = 'typing';
            lastAutoPhase = 0;
          } else if (t < 3.8) {
            digits = '482999';
            state = 'invalid';
            if (lastAutoPhase !== 1) {
              lastAutoPhase = 1;
              if (mode !== 'before') sx.impulse(520);
            }
          } else {
            digits = '482910';
            state = 'valid';
            lastAutoPhase = 2;
          }
        } else if (state === 'invalid') {
          digits = '482999';
        }

        if (mode === 'before') sx.snap(0);
        else sx.step(0.016);
        row.style.transform = `translate3d(${sx.value.toFixed(1)}px, 0, 0)`;

        cells.forEach((c, i) => {
          c.textContent = digits[i] || '';
          if (state === 'valid') {
            c.style.background = '#111113';
            c.style.color = '#FFFFFF';
          } else if (state === 'invalid') {
            c.style.background = '#FEE2E2';
            c.style.color = '#B91C1C';
          } else {
            c.style.background = '#FFFFFF';
            c.style.color = '#111113';
          }
        });
      },
      destroy() {},
    };
  },

  // 10.8 Undo Toast Stack (Topinspo Vocabulary + Sonner physics) — Click Archive then Undo!
  '10.8'(el) {
    el.style.background = '#F6F6F6';
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;overflow:hidden;font-family:"Inter",-apple-system,sans-serif;';

    const list = document.createElement('div');
    list.style.cssText = 'width:380px;display:flex;flex-direction:column;gap:10px;';

    const rowA = document.createElement('div');
    rowA.style.cssText = 'border-radius:16px;background:#FFFFFF;padding:14px 18px;box-shadow:0 14px 36px -16px rgba(17,17,19,0.12);display:flex;justify-content:space-between;align-items:center;transition:transform 260ms cubic-bezier(0.23,1,0.32,1),opacity 220ms ease;';
    rowA.innerHTML = '<span style="font-size:14.5px;font-weight:600;color:#111113">Q4 Design Review Notes</span><button type="button" id="undo-archive" style="height:34px;padding:0 12px;border-radius:999px;border:none;background:#F2F2F5;color:#111113;font-family:inherit;font-size:13px;font-weight:500;cursor:pointer">Archive</button>';

    const rowB = document.createElement('div');
    rowB.style.cssText = 'border-radius:16px;background:#FFFFFF;padding:14px 18px;box-shadow:0 14px 36px -16px rgba(17,17,19,0.10);display:flex;justify-content:space-between;align-items:center;';
    rowB.innerHTML = '<span style="font-size:14.5px;font-weight:500;color:#5F5F67">Optical Shader Benchmarks</span><span style="font-size:13px;color:#5F5F67">Saved</span>';

    list.append(rowA, rowB);

    const toast = document.createElement('div');
    toast.style.cssText = `
      position:absolute;left:50%;bottom:22px;width:332px;margin-left:-166px;border-radius:999px;
      background:#0E0E10;color:#FFFFFF;padding:8px 10px 8px 20px;
      box-shadow:0 22px 48px -12px rgba(17,17,19,0.42);
      display:flex;align-items:center;justify-content:space-between;will-change:transform,opacity;
    `;
    toast.innerHTML = '<span style="font-size:13.5px;font-weight:500">Note archived</span><button type="button" id="undo-restore" style="height:32px;padding:0 14px;border-radius:999px;border:none;background:#FFFFFF;color:#111113;font-family:inherit;font-size:13px;font-weight:600;cursor:pointer">Undo</button>';

    wrap.append(list, toast);
    el.appendChild(wrap);

    let userArchived = null;
    const st = new RK4Spring(0, { stiffness: 300, damping: 24 });

    rowA.querySelector('#undo-archive').addEventListener('click', () => { userArchived = true; });
    toast.querySelector('#undo-restore').addEventListener('click', () => { userArchived = false; });

    return {
      tick(T, mode = 'after') {
        const auto = (T % DUR) > 1.8 && (T % DUR) < 4.4;
        const archived = userArchived !== null ? userArchived : auto;
        if (mode === 'before') st.snap(archived ? 1 : 0);
        else { st.setTarget(archived ? 1 : 0); st.step(0.016); }

        rowA.style.opacity = archived ? '0.18' : '1';
        rowA.style.transform = archived ? 'translate3d(-18px,0,0) scale(0.97)' : 'translate3d(0,0,0) scale(1)';
        toast.style.opacity = `${clamp(st.value, 0, 1).toFixed(3)}`;
        toast.style.transform = `translate3d(0, ${((1 - st.value) * 56).toFixed(1)}px, 0) scale(${(0.94 + 0.06 * st.value).toFixed(4)})`;
        toast.style.pointerEvents = archived ? 'auto' : 'none';
      },
      destroy() {},
    };
  },
};
