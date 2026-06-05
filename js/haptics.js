/* Baytna Smart — web haptics.
   Technique per haptics.lochie.me (Lochie Axon): iOS Taptic Engine is triggered by
   toggling a hidden <input type="checkbox" switch> via label.click(); Android/Chrome
   use navigator.vibrate(). "Intensity" is simulated on vibrate by duty-cycle chopping.

   Note: on iOS the switch trick produces a fixed tap, so single-pulse presets
   (light/medium/heavy/soft/rigid/selection) feel the same; multi-pulse presets
   (success/warning/error/nudge) are replayed tap-by-tap so they feel distinct.
   On Android every preset differs (duration + intensity). */
(function () {
  "use strict";
  const PRESETS = {
    selection: { pattern: [{ duration: 8, intensity: .3 }] },
    light:     { pattern: [{ duration: 15, intensity: .4 }] },
    medium:    { pattern: [{ duration: 25, intensity: .7 }] },
    heavy:     { pattern: [{ duration: 35, intensity: 1 }] },
    soft:      { pattern: [{ duration: 40, intensity: .5 }] },
    rigid:     { pattern: [{ duration: 10, intensity: 1 }] },
    success:   { pattern: [{ duration: 30, intensity: .5 }, { delay: 60, duration: 40, intensity: 1 }] },
    warning:   { pattern: [{ duration: 40, intensity: .8 }, { delay: 100, duration: 40, intensity: .6 }] },
    error:     { pattern: [{ duration: 40, intensity: .7 }, { delay: 40, duration: 40, intensity: .7 }, { delay: 40, duration: 40, intensity: .9 }, { delay: 40, duration: 50, intensity: .6 }] },
    nudge:     { pattern: [{ duration: 80, intensity: .8 }, { delay: 80, duration: 50, intensity: .3 }] },
  };
  const PERIOD = 20; // ms — duty-cycle window for intensity simulation
  const hasVibrate = typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const supported = hasVibrate || isIOS;

  function chop(dur, intensity) {
    if (intensity >= 1) return [dur];
    if (intensity <= 0) return [];
    const on = Math.max(1, Math.round(PERIOD * intensity)), off = PERIOD - on, out = [];
    let rem = dur;
    while (rem >= PERIOD) { out.push(on, off); rem -= PERIOD; }
    if (rem > 0) { const c = Math.max(1, Math.round(rem * intensity)); out.push(c); const h = rem - c; if (h > 0) out.push(h); }
    return out;
  }
  function buildPattern(vibs) {
    const s = [];
    for (const v of vibs) {
      const inten = Math.max(0, Math.min(1, v.intensity == null ? 1 : v.intensity));
      const delay = v.delay || 0;
      if (delay > 0) {
        if (s.length > 0 && s.length % 2 === 0) s[s.length - 1] += delay;
        else { if (s.length === 0) s.push(0); s.push(delay); }
      }
      const chopped = chop(v.duration, inten);
      if (chopped.length === 0) {
        if (s.length > 0 && s.length % 2 === 0) s[s.length - 1] += v.duration;
        else if (v.duration > 0) s.push(0, v.duration);
        continue;
      }
      for (const c of chopped) s.push(c);
    }
    return s;
  }

  // hidden iOS switch (kept rendered & off-screen — not display:none, so the Taptic fires)
  let lbl = null;
  function ensureDOM() {
    if (lbl || typeof document === "undefined" || !document.body) return;
    const id = "baytna-haptic-switch";
    lbl = document.createElement("label");
    lbl.setAttribute("for", id); lbl.setAttribute("aria-hidden", "true");
    lbl.style.cssText = "position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none";
    const sw = document.createElement("input");
    sw.type = "checkbox"; sw.setAttribute("switch", ""); sw.id = id; sw.tabIndex = -1;
    sw.style.cssText = "all:initial;appearance:auto";
    lbl.appendChild(sw); document.body.appendChild(lbl);
  }

  const KEY = "baytna-haptics";
  let enabled = localStorage.getItem(KEY) !== "0"; // default ON everywhere (incl. iPhone)

  // Don't spam the iOS Taptic engine on rapid taps (it stops honoring it if flooded).
  const TAPTIC_MIN_MS = 30;
  const now = () => (window.performance && performance.now ? performance.now() : Date.now());
  let lastTaptic = 0;
  function tapticOnce() { ensureDOM(); if (lbl) lbl.click(); }

  function fire(preset) {
    if (!enabled || !supported) return;
    const p = PRESETS[preset] || PRESETS.selection;
    if (hasVibrate) { try { navigator.vibrate(buildPattern(p.pattern)); } catch (e) {} }
    if (!isIOS) return;                 // Android/desktop handled by vibrate above
    const t0 = now();
    if (t0 - lastTaptic < TAPTIC_MIN_MS) return;
    lastTaptic = t0;
    let at = 0; // iOS: replay one tap per pulse so success/warning/error feel distinct
    p.pattern.forEach((pulse, i) => {
      at += (pulse.delay || 0);
      if (i === 0) tapticOnce(); else setTimeout(tapticOnce, at);
    });
  }

  // Varied feel per interaction. iOS only differs on the multi-pulse ones; Android on all.
  function presetFor(el) {
    if (el.dataset && el.dataset.haptic) return el.dataset.haptic;
    if (el.id === "themeToggle") return "rigid";
    if (el.matches(".btn-primary, .btn.lg, .nav-cta")) return "heavy";   // important CTAs
    if (el.matches(".btn-ghost")) return "soft";                         // secondary buttons
    if (el.matches("#tUp, #tDown")) return "rigid";                      // firm click per AC step
    if (el.matches(".seg-btn, .mode")) return "selection";               // segmented controls
    if (el.matches(".dev, .auto")) return el.classList.contains("on") ? "warning" : "success"; // off vs on
    if (el.matches(".tab")) return "light";                              // app tabs
    if (el.matches(".chip-sc")) return "light";                          // scene chips
    if (el.matches(".btn")) return "medium";                             // other buttons
    return "light";                                                      // links, summaries, generic
  }

  const BTN_SEL = 'button, a[href], [role="button"], summary, .btn, .seg-btn, .tab, .dev, .auto, .mode, .chip-sc, .icon-btn, .qa summary';

  function bind() {
    ensureDOM();

    // Delegated: almost every clickable element taps, with a varied preset.
    document.addEventListener("click", (e) => {
      const el = e.target.closest(BTN_SEL);
      if (!el || el === lbl || el.id === "hapticToggle") return; // toggle has its own handler
      if (el.type === "submit" && el.form) return;               // real form submit -> result haptic handles it
      fire(presetFor(el));
    }, true);

    // FAQ accordion — soft tap when a question opens
    document.querySelectorAll(".qa").forEach(d =>
      d.addEventListener("toggle", () => { if (d.open) fire("soft"); }, { passive: true }));

    // optional on/off toggle in the nav (shown on touch devices)
    const tgl = document.getElementById("hapticToggle");
    if (tgl) {
      const sync = () => { tgl.classList.toggle("is-off", !enabled); tgl.setAttribute("aria-pressed", String(enabled)); };
      sync();
      tgl.addEventListener("click", () => { api.set(!enabled); sync(); if (enabled) fire("medium"); });
    }
  }

  const api = {
    fire,
    set(v) { enabled = !!v; localStorage.setItem(KEY, v ? "1" : "0"); },
    get enabled() { return enabled; },
    supported,
  };
  window.BaytnaHaptics = api;

  if (document.readyState !== "loading") bind();
  else document.addEventListener("DOMContentLoaded", bind);
})();
