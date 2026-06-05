/* GSAP Showroom — Baytna Smart
   Demonstrates as many GSAP features as possible. Not the final site. */

const PLUGINS = [ScrollTrigger, ScrollToPlugin, DrawSVGPlugin, MotionPathPlugin, MorphSVGPlugin,
  SplitText, ScrambleTextPlugin, TextPlugin, Flip, Draggable, InertiaPlugin, Observer,
  Physics2DPlugin, CustomEase, CustomWiggle, CustomBounce].filter(Boolean);
gsap.registerPlugin(...PLUGINS);

const NS = "http://www.w3.org/2000/svg";
const COLORS = ["#16A6A6", "#34C759", "#5FD0FF", "#7BE8B0", "#0B3D5C"];
const R = gsap.utils.random;

/* tiny element helper */
function E(tag, parent, p = {}) {
  const isSvg = ["svg", "path", "circle", "line", "g", "rect", "polygon", "ellipse"].includes(tag);
  const el = isSvg ? document.createElementNS(NS, tag) : document.createElement(tag);
  if (p.cls) isSvg ? el.setAttribute("class", p.cls) : (el.className = p.cls);
  if (p.text != null) el.textContent = p.text;
  if (p.html != null) el.innerHTML = p.html;
  if (p.attr) for (const k in p.attr) el.setAttribute(k, p.attr[k]);
  if (p.css) Object.assign(el.style, p.css);
  if (parent) parent.appendChild(el);
  return el;
}
function grid(stage, n, cols) {
  const g = E("div", stage, { css: { display: "grid", gridTemplateColumns: `repeat(${cols},1fr)`, gap: "8px" } });
  const items = [];
  for (let i = 0; i < n; i++) items.push(E("div", g, { cls: "dot", css: { width: "12px", height: "12px" } }));
  return items;
}
function polyD(cx, cy, r, n, rot = -Math.PI / 2) {
  let d = "";
  for (let i = 0; i < n; i++) { const a = rot + i * 2 * Math.PI / n; d += (i ? "L" : "M") + (cx + r * Math.cos(a)).toFixed(1) + "," + (cy + r * Math.sin(a)).toFixed(1); }
  return d + "Z";
}
function starD(cx, cy, R1, R2, n) {
  let d = "";
  for (let i = 0; i < 2 * n; i++) { const rr = i % 2 ? R2 : R1, a = -Math.PI / 2 + i * Math.PI / n; d += (i ? "L" : "M") + (cx + rr * Math.cos(a)).toFixed(1) + "," + (cy + rr * Math.sin(a)).toFixed(1); }
  return d + "Z";
}

/* ───────────── DEMO REGISTRY ───────────── */
const DEMOS = [
  // ── CORE TWEENS ──
  { t: "to()", g: "core", build: s => { const b = E("div", s, { cls: "box" }); return gsap.to(b, { x: 70, rotation: 15, duration: 1, repeat: -1, yoyo: true, ease: "power2.inOut" }); } },
  { t: "from()", g: "core", build: s => { const b = E("div", s, { cls: "box" }); return gsap.from(b, { scale: 0, autoAlpha: 0, rotation: -90, duration: 1, repeat: -1, repeatDelay: 0.8, ease: "back.out(1.7)" }); } },
  { t: "fromTo()", g: "core", build: s => { const b = E("div", s, { cls: "dot", css: { width: "30px", height: "30px" } }); return gsap.fromTo(b, { x: -80, autoAlpha: 0 }, { x: 80, autoAlpha: 1, duration: 1.2, repeat: -1, yoyo: true, ease: "power3.inOut" }); } },
  { t: "rotation", g: "core", build: s => { const b = E("div", s, { cls: "box", css: { borderRadius: "8px" } }); return gsap.to(b, { rotation: 360, duration: 3, repeat: -1, ease: "none" }); } },
  { t: "scale pulse", g: "core", build: s => { const b = E("div", s, { cls: "dot", css: { width: "40px", height: "40px" } }); return gsap.to(b, { scale: 1.8, duration: 0.9, repeat: -1, yoyo: true, ease: "sine.inOut" }); } },
  { t: "skew", g: "core", build: s => { const b = E("div", s, { cls: "box" }); return gsap.to(b, { skewX: 30, skewY: 8, duration: 1, repeat: -1, yoyo: true, ease: "power1.inOut" }); } },
  { t: "color cycle", g: "core", build: s => { const b = E("div", s, { cls: "box" }); return gsap.to(b, { keyframes: { backgroundColor: COLORS }, duration: 4, repeat: -1, ease: "none" }); } },
  { t: "keyframes path", g: "core", build: s => { const b = E("div", s, { cls: "dot", css: { width: "22px", height: "22px" } }); return gsap.to(b, { keyframes: [{ x: 70, y: -40 }, { x: -70, y: -40 }, { x: -70, y: 40 }, { x: 70, y: 40 }, { x: 0, y: 0 }], duration: 4, repeat: -1, ease: "power1.inOut" }); } },

  // ── STAGGER ──
  { t: "stagger · center", g: "stagger", build: s => { const it = grid(s, 36, 6); return gsap.to(it, { scale: 1.9, backgroundColor: "#34C759", duration: 0.7, repeat: -1, yoyo: true, ease: "sine.inOut", stagger: { each: 0.05, from: "center", grid: [6, 6] } }); } },
  { t: "stagger · random", g: "stagger", build: s => { const it = grid(s, 36, 6); return gsap.to(it, { autoAlpha: 0.15, scale: 0.4, duration: 0.6, repeat: -1, yoyo: true, ease: "power1.inOut", stagger: { each: 0.04, from: "random" } }); } },
  { t: "stagger · wave", g: "stagger", build: s => { const wrap = E("div", s, { css: { display: "flex", gap: "5px", alignItems: "center" } }); const bars = []; for (let i = 0; i < 16; i++) bars.push(E("div", wrap, { css: { width: "8px", height: "60px", borderRadius: "6px", background: "var(--grad-save)" } })); return gsap.to(bars, { scaleY: 0.25, transformOrigin: "center", duration: 0.7, repeat: -1, yoyo: true, ease: "sine.inOut", stagger: { each: 0.08, repeat: -1, yoyo: true } }); } },

  // ── EASES ──
  {
    t: "ease lab", g: "ease", build: s => {
      const eases = ["power4.out", "back.out(2)", "elastic.out(1,0.4)", "bounce.out", "expo.out", "circ.out"];
      const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6, yoyo: true });
      const col = E("div", s, { css: { display: "flex", flexDirection: "column", gap: "6px", width: "85%" } });
      eases.forEach((e, i) => {
        const row = E("div", col, { css: { position: "relative", height: "14px" } });
        E("span", row, { text: e.split(".")[0], css: { position: "absolute", left: 0, top: "-3px", fontFamily: "var(--fm)", fontSize: "9px", color: "#7fa" } });
        const d = E("div", row, { cls: "dot", css: { width: "12px", height: "12px", position: "absolute", right: 0 } });
        tl.from(d, { x: -180, duration: 1.4, ease: e }, 0);
      });
      return tl;
    }
  },
  { t: "CustomEase", g: "ease", build: s => { CustomEase.create("hop", "M0,0 C0.14,0 0.27,1 0.5,1 0.73,1 0.86,0 1,0"); const b = E("div", s, { cls: "box" }); return gsap.to(b, { y: -55, duration: 1.4, ease: "hop", repeat: -1 }); } },
  { t: "CustomWiggle", g: "ease", build: s => { CustomWiggle.create("wig", { wiggles: 8, type: "easeOut" }); const b = E("div", s, { cls: "box" }); return gsap.to(b, { rotation: 18, duration: 2, ease: "wig", repeat: -1, repeatDelay: 0.4 }); } },
  { t: "CustomBounce", g: "ease", build: s => { CustomBounce.create("bnc", { strength: 0.65, squash: 2 }); const b = E("div", s, { cls: "dot", css: { width: "34px", height: "34px" } }); return gsap.fromTo(b, { y: -70 }, { y: 55, duration: 1.8, ease: "bnc", repeat: -1, repeatDelay: 0.3 }); } },

  // ── TIMELINE ──
  { t: "timeline · sequence", g: "timeline", build: s => { const b = E("div", s, { cls: "box" }); return gsap.timeline({ repeat: -1, repeatDelay: 0.5 }).to(b, { x: 70 }).to(b, { rotation: 180, backgroundColor: "#5FD0FF" }).to(b, { y: -40, scale: 1.3 }).to(b, { x: 0, y: 0, rotation: 360, scale: 1, backgroundColor: "#16A6A6" }); } },
  {
    t: "timeline · position", g: "timeline", build: s => {
      const a = E("div", s, { cls: "dot", css: { width: "26px", height: "26px", background: "#16A6A6" } });
      const b = E("div", s, { cls: "dot", css: { width: "26px", height: "26px", background: "#34C759", position: "absolute" } });
      return gsap.timeline({ repeat: -1, yoyo: true, defaults: { duration: 1, ease: "power2.inOut" } })
        .to(a, { x: -60 }, 0).to(b, { x: 60 }, 0).to(a, { y: -40 }, "<0.3").to(b, { y: 40 }, "<");
    }
  },
  {
    t: "nested timelines", g: "timeline", build: s => {
      const a = E("div", s, { cls: "box", css: { width: "40px", height: "40px" } });
      const b = E("div", s, { cls: "dot", css: { width: "20px", height: "20px", position: "absolute" } });
      const t1 = gsap.timeline().to(a, { rotation: 360, duration: 2, ease: "none" });
      const t2 = gsap.timeline().to(b, { x: 70, duration: 1 }).to(b, { x: -70, duration: 1 });
      return gsap.timeline({ repeat: -1 }).add(t1, 0).add(t2, 0);
    }
  },

  // ── SVG ──
  {
    t: "DrawSVG", g: "svg", build: s => {
      const svg = E("svg", s, { attr: { viewBox: "0 0 200 120", width: "200", height: "120" } });
      const p = E("path", svg, { attr: { d: "M10,90 C40,10 70,10 100,60 130,110 160,110 190,30", fill: "none", stroke: "#34C759", "stroke-width": "4", "stroke-linecap": "round" } });
      return gsap.fromTo(p, { drawSVG: "0% 0%" }, { drawSVG: "0% 100%", duration: 1.6, repeat: -1, repeatDelay: 0.5, ease: "power1.inOut", yoyo: true });
    }
  },
  {
    t: "DrawSVG · loader", g: "svg", build: s => {
      const svg = E("svg", s, { attr: { viewBox: "0 0 100 100", width: "90", height: "90" } });
      const c = E("circle", svg, { attr: { cx: 50, cy: 50, r: 38, fill: "none", stroke: "#16A6A6", "stroke-width": "7", "stroke-linecap": "round" } });
      gsap.set(svg, { rotation: -90, transformOrigin: "center" });
      gsap.to(svg, { rotation: 270, duration: 2, repeat: -1, ease: "none" });
      return gsap.fromTo(c, { drawSVG: "0% 12%" }, { drawSVG: "0% 92%", duration: 1.2, repeat: -1, yoyo: true, ease: "power1.inOut" });
    }
  },
  {
    t: "MotionPath", g: "svg", build: s => {
      const svg = E("svg", s, { attr: { viewBox: "0 0 240 150", width: "240", height: "150" } });
      const path = E("path", svg, { attr: { d: "M20,120 C60,10 100,150 140,60 180,-10 210,90 220,40", fill: "none", stroke: "rgba(95,208,255,.35)", "stroke-width": "2" } });
      const ship = E("path", svg, { attr: { d: "M0,-7 L12,0 L0,7 Z", fill: "#7BE8B0" } });
      return gsap.to(ship, { motionPath: { path: path, align: path, alignOrigin: [0.5, 0.5], autoRotate: true }, duration: 3.5, repeat: -1, ease: "none" });
    }
  },
  {
    t: "MorphSVG", g: "svg", build: s => {
      const svg = E("svg", s, { attr: { viewBox: "0 0 100 100", width: "120", height: "120" } });
      const p = E("path", svg, { attr: { d: polyD(50, 50, 32, 4), fill: "none", stroke: "#34C759", "stroke-width": "4", "stroke-linejoin": "round" } });
      const shapes = [polyD(50, 50, 34, 3), starD(50, 50, 36, 15, 5), polyD(50, 50, 32, 6), "M22,55 L50,24 L78,55 L78,80 L22,80 Z", polyD(50, 50, 32, 4)];
      const tl = gsap.timeline({ repeat: -1, defaults: { duration: 1, ease: "power2.inOut" } });
      shapes.forEach(d => tl.to(p, { morphSVG: d }, "+=0.5"));
      return tl;
    }
  },

  // ── TEXT ──
  { t: "SplitText · chars", g: "text", build: s => { const h = E("div", s, { cls: "bigtext", text: "Baytna", css: { color: "#fff" } }); const sp = SplitText.create(h, { type: "chars" }); return gsap.from(sp.chars, { yPercent: 130, autoAlpha: 0, stagger: 0.06, duration: 0.7, ease: "back.out(2)", repeat: -1, repeatDelay: 1.4 }); } },
  { t: "SplitText · words wave", g: "text", build: s => { const h = E("div", s, { text: "smarter home lower bills", css: { fontFamily: "var(--fd)", fontWeight: 700, fontSize: "22px", color: "#cfe", maxWidth: "90%", textAlign: "center" } }); const sp = SplitText.create(h, { type: "words" }); return gsap.to(sp.words, { yPercent: -40, color: "#34C759", duration: 0.7, ease: "sine.inOut", stagger: { each: 0.12, repeat: -1, yoyo: true } }); } },
  { t: "SplitText · lines", g: "text", build: s => { const h = E("div", s, { html: "Make your home<br>smart and<br>save energy.", css: { fontFamily: "var(--fd)", fontWeight: 700, fontSize: "20px", color: "#fff", textAlign: "center", lineHeight: 1.25 } }); const sp = SplitText.create(h, { type: "lines", mask: "lines" }); return gsap.from(sp.lines, { yPercent: 110, autoAlpha: 0, stagger: 0.18, duration: 0.7, ease: "power3.out", repeat: -1, repeatDelay: 1.4 }); } },
  { t: "ScrambleText", g: "text", build: s => { const h = E("div", s, { cls: "mono", css: { fontSize: "20px", color: "#7BE8B0" } }); return gsap.timeline({ repeat: -1 }).to(h, { duration: 1.6, scrambleText: { text: "lower bills", chars: "upperCase", speed: 0.5 } }).to(h, { duration: 1.6, scrambleText: { text: "save energy", chars: "01" }, delay: 0.8 }); } },
  { t: "TextPlugin · type", g: "text", build: s => { const h = E("div", s, { cls: "mono", css: { fontSize: "18px", color: "#cfe" } }); return gsap.timeline({ repeat: -1, repeatDelay: 0.6 }).to(h, { duration: 1.4, text: "Baytna Smart ⌁", ease: "none" }).to(h, { duration: 0.6, text: "", ease: "none", delay: 1 }); } },
  { t: "counter", g: "text", build: s => { const h = E("div", s, { cls: "bigtext", css: { color: "#34C759" } }); const o = { v: 0 }; return gsap.to(o, { v: 1284, duration: 2.2, ease: "power1.out", repeat: -1, repeatDelay: 1, onUpdate() { h.textContent = Math.round(o.v).toLocaleString(); }, onRepeat() { o.v = 0; } }); } },

  // ── INTERACTIVE (no auto-loop) ──
  { t: "Draggable + Inertia", g: "interact", hint: "drag &amp; flick me", build: s => { const c = E("div", s, { cls: "chip", text: "drag me" }); Draggable.create(c, { type: "x,y", bounds: s, inertia: true, edgeResistance: 0.7 }); return null; } },
  {
    t: "Flip", g: "interact", hint: "click to Flip", build: s => {
      const row = E("div", s, { css: { display: "flex", gap: "16px" } });
      const left = E("div", row, { css: { width: "60px", height: "90px", borderRadius: "12px", border: "1px dashed rgba(255,255,255,.2)", display: "grid", placeItems: "center" } });
      const right = E("div", row, { css: { width: "60px", height: "90px", borderRadius: "12px", border: "1px dashed rgba(255,255,255,.2)", display: "grid", placeItems: "center" } });
      const box = E("div", left, { cls: "box", css: { width: "44px", height: "44px" } });
      s.style.cursor = "pointer";
      s.addEventListener("click", () => { const st = Flip.getState(box); (box.parentElement === left ? right : left).appendChild(box); Flip.from(st, { duration: 0.6, ease: "power2.inOut", scale: true }); });
      return null;
    }
  },
  {
    t: "Observer", g: "interact", hint: "drag / scroll me", build: s => {
      const svg = E("svg", s, { attr: { viewBox: "0 0 100 100", width: "100", height: "100" } });
      const p = E("path", svg, { attr: { d: starD(50, 50, 38, 17, 6), fill: "none", stroke: "#5FD0FF", "stroke-width": "3" } });
      gsap.set(p, { transformOrigin: "center" });
      Observer.create({ target: s, type: "wheel,touch,pointer", onChange: self => gsap.to(p, { rotation: "+=" + (self.deltaX + self.deltaY) * 0.4, duration: 0.8, ease: "power2.out" }) });
      gsap.to(p, { rotation: 360, duration: 14, repeat: -1, ease: "none" });
      return null;
    }
  },
  {
    t: "Physics2D burst", g: "interact", hint: "click to burst", build: s => {
      s.style.cursor = "pointer";
      const emit = () => { for (let i = 0; i < 22; i++) { const d = E("div", s, { cls: "dot", css: { width: R(5, 11) + "px", height: R(5, 11) + "px", position: "absolute", background: gsap.utils.random(COLORS) } }); gsap.set(d, { x: 0, y: 30 }); gsap.to(d, { duration: R(1.1, 1.8), physics2D: { velocity: R(280, 520), angle: R(210, 330), gravity: 900 }, autoAlpha: 0, onComplete: () => d.remove() }); } };
      E("div", s, { cls: "chip", text: "BURST", css: { pointerEvents: "none" } });
      s.addEventListener("click", emit); emit();
      return null;
    }
  },

  // ── UTILS ──
  {
    t: "utils · interpolate", g: "utils", hint: "move the slider", build: s => {
      const wrap = E("div", s, { css: { width: "85%", textAlign: "center" } });
      const box = E("div", wrap, { cls: "box", css: { margin: "0 auto 14px" } });
      const rng = E("input", wrap, { attr: { type: "range", min: 0, max: 100, value: 30 }, css: { width: "100%" } });
      const lab = E("div", wrap, { cls: "mono", css: { fontSize: "11px", color: "#7fa", marginTop: "6px" } });
      const toColor = gsap.utils.interpolate(["#0B3D5C", "#16A6A6", "#34C759"]);
      const update = () => { const v = +rng.value / 100; gsap.set(box, { x: gsap.utils.mapRange(0, 1, -70, 70, v), rotation: gsap.utils.mapRange(0, 1, 0, 180, v), backgroundColor: toColor(v) }); lab.textContent = "mapRange → x:" + Math.round(gsap.utils.mapRange(0, 1, -70, 70, v)) + "  v:" + v.toFixed(2); };
      rng.addEventListener("input", update); update();
      return null;
    }
  },
  { t: "utils · random/snap", g: "utils", build: s => { const it = grid(s, 25, 5); const snap = gsap.utils.snap(0.5); return gsap.to(it, { x: () => snap(R(-1, 1)) * 30, y: () => snap(R(-1, 1)) * 30, backgroundColor: () => gsap.utils.random(COLORS), duration: 0.7, repeat: -1, repeatRefresh: true, repeatDelay: 0.5, ease: "power2.inOut", stagger: { amount: 0.4, from: "random" } }); } },
];

/* ───────────── render cards ───────────── */
function render() {
  const wrap = document.getElementById("grid");
  const anims = [];
  DEMOS.forEach(d => {
    const card = E("article", wrap, { cls: "demo" });
    const head = E("header", card);
    E("h3", head, { text: d.t });
    E("span", head, { cls: "tag", text: d.g });
    const stage = E("div", card, { cls: "stage" });
    const foot = E("footer", card);
    let anim = null;
    try { anim = d.build(stage); } catch (e) { console.warn("demo failed:", d.t, e); }
    if (anim) {
      E("span", foot, { cls: "hint", text: anim.repeat && anim.repeat() === -1 ? "looping" : "one-shot" });
      const btn = E("button", foot, { cls: "replay", text: "↻ Replay" });
      btn.addEventListener("click", () => anim.restart());
      anims.push({ card, anim });
    } else {
      E("span", foot, { cls: "hint", html: d.hint || "interactive" });
      E("span", foot, { cls: "mono", text: "▸", css: { color: "#34C759" } });
    }
  });
  document.getElementById("demo-count").textContent = DEMOS.length + " live demos · GSAP " + gsap.version;
  document.getElementById("ver").textContent = "GSAP " + gsap.version;

  // pause off-screen loops for performance
  const io = new IntersectionObserver(es => es.forEach(en => {
    const a = anims.find(x => x.card === en.target); if (!a) return;
    en.isIntersecting ? a.anim.play() : a.anim.pause();
  }), { rootMargin: "120px" });
  anims.forEach(a => io.observe(a.card));
}

/* ───────────── scroll-driven demos ───────────── */
function scrollDemos() {
  // top progress bar
  gsap.to("#scroll-progress", { scaleX: 1, ease: "none", scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.3 } });

  // pin + scrub
  gsap.timeline({ scrollTrigger: { trigger: "#pinSection", start: "top top", end: "+=80%", pin: "#pinStage", scrub: 1 } })
    .from(".pin-card", { yPercent: 60, autoAlpha: 0, rotation: -8, stagger: 0.15 })
    .to(".pin-card", { scale: 1.08, color: "#34C759", stagger: 0.1 });

  // parallax
  gsap.utils.toArray("#parallax .layer").forEach(l => {
    gsap.to(l, { y: +l.dataset.speed, ease: "none", scrollTrigger: { trigger: "#parallax", start: "top bottom", end: "bottom top", scrub: true } });
  });

  // horizontal scroll (pin vertical, move track horizontally)
  const track = document.getElementById("hscrollTrack");
  const dist = () => track.scrollWidth - document.getElementById("hscroll").offsetWidth;
  gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: "#hscroll", start: "top top", end: () => "+=" + dist(), pin: true, scrub: 1, invalidateOnRefresh: true } });
}

function boot() {
  render();
  scrollDemos();
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot);
else window.addEventListener("load", boot);
