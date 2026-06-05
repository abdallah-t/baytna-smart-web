/* Baytna Smart — app-demo page */
gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
gsap.defaults({ ease: "power3.out", duration: 0.7 });
const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* inline icons (Lucide-style) */
const ICONS = {
  home: '<svg viewBox="0 0 24 24"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg>',
  ac: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="9" rx="2"/><path d="M7 18v1M12 18v2M17 18v1"/></svg>',
  bolt: '<svg viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>',
  auto: '<svg viewBox="0 0 24 24"><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/><circle cx="12" cy="12" r="3.4"/></svg>',
  bulb: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/></svg>',
  heat: '<svg viewBox="0 0 24 24"><path d="M9 4v9a3 3 0 1 0 6 0V4"/><path d="M9 8h6"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
};
document.querySelectorAll("[data-ic]").forEach(i => { i.innerHTML = ICONS[i.dataset.ic] || ""; });

/* ambient video bg */
(function vbg() {
  const w = document.querySelector(".vbg"); if (!w) return;
  const scene = w.dataset.scene, theme = () => window.BaytnaTheme();
  const setPoster = () => { w.style.backgroundImage = `url(media/anim/${scene}_${theme()}.jpg)`; w.style.backgroundSize = "cover"; w.style.backgroundPosition = "center"; };
  setPoster();
  let vid;
  if (!REDUCED) {
    vid = document.createElement("video"); vid.muted = vid.loop = vid.playsInline = vid.autoplay = true;
    vid.poster = `media/anim/${scene}_${theme()}.jpg`; vid.src = `media/anim/${scene}_${theme()}.mp4`;
    w.appendChild(vid); vid.play().catch(() => {});
  }
  window.addEventListener("themechange", () => { setPoster(); if (vid) { vid.poster = `media/anim/${scene}_${theme()}.jpg`; vid.src = `media/anim/${scene}_${theme()}.mp4`; vid.play().catch(() => {}); } });
})();

/* liquid-metal nav mark: live WebGL2 shader (true transparency) */
if (window.BaytnaLiquid) window.BaytnaLiquid.init();

function countUp(el) {
  const t = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), o = { v: 0 };
  gsap.to(o, { v: t, duration: 1.3, ease: "power2.out", onUpdate() { el.textContent = dec ? o.v.toFixed(dec) : Math.round(o.v).toLocaleString(); } });
}

/* build energy chart bars */
(function echart() {
  const c = document.getElementById("echart"); if (!c) return;
  const vals = [55, 70, 48, 82, 60, 90, 72];
  vals.forEach(v => { const b = document.createElement("div"); b.className = "eb"; b.style.height = v + "%"; c.appendChild(b); });
})();

/* dial fraction (temp 16–30 → fill) */
function setDial(temp, animate) {
  const fill = document.querySelector(".dial-fill"); if (!fill) return;
  const frac = gsap.utils.clamp(0.05, 1, (30 - temp) / 14 + 0.1); // cooler = fuller
  gsap.to(fill, { drawSVG: `0% ${Math.round(frac * 100)}%`, duration: animate && !REDUCED ? 0.6 : 0, ease: "power2.out" });
}

/* per-screen entrance content */
function animateScreen(name) {
  if (REDUCED) { document.querySelectorAll(`[data-screen="${name}"] .num`).forEach(countUp); return; }
  const scope = document.querySelector(`[data-screen="${name}"]`);
  if (name === "home") {
    countUp(scope.querySelector(".save-v .num"));
    gsap.from(scope.querySelectorAll(".dev"), { y: 16, autoAlpha: 0, stagger: .07, duration: .5, overwrite: true });
    gsap.from(scope.querySelectorAll(".chip-sc"), { y: 10, autoAlpha: 0, stagger: .05, duration: .4, delay: .2, overwrite: true });
  } else if (name === "ac") {
    const o = { v: 28 }; gsap.to(o, { v: 21, duration: 1, ease: "power2.out", onUpdate() { document.getElementById("acTemp").textContent = Math.round(o.v); } });
    setDial(21, true);
  } else if (name === "energy") {
    countUp(scope.querySelector(".save-v .num"));
    gsap.fromTo(scope.querySelectorAll(".eb"), { scaleY: 0 }, { scaleY: 1, transformOrigin: "bottom", stagger: .05, duration: .6, ease: "power2.out", overwrite: true });
    gsap.from(scope.querySelectorAll(".ebreak div"), { y: 12, autoAlpha: 0, stagger: .05, duration: .4, delay: .2, overwrite: true });
  } else if (name === "auto") {
    gsap.from(scope.querySelectorAll(".auto"), { x: 24, autoAlpha: 0, stagger: .08, duration: .5, overwrite: true });
  }
}

/* tab switching */
let current = "home";
function go(name) {
  if (name === current) return;
  const from = document.querySelector(`.screen[data-screen="${current}"]`);
  const to = document.querySelector(`.screen[data-screen="${name}"]`);
  const dir = ["home", "ac", "energy", "auto"].indexOf(name) > ["home", "ac", "energy", "auto"].indexOf(current) ? 1 : -1;
  document.querySelectorAll(".tab").forEach(t => t.classList.toggle("is-active", t.dataset.go === name));
  if (REDUCED) { from.classList.remove("is-active"); to.classList.add("is-active"); current = name; animateScreen(name); return; }
  gsap.to(from, { xPercent: -30 * dir, autoAlpha: 0, duration: .3, ease: "power2.in", onComplete: () => from.classList.remove("is-active") });
  to.classList.add("is-active");
  gsap.fromTo(to, { xPercent: 30 * dir, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: .45, ease: "power3.out" });
  current = name;
  animateScreen(name);
}
document.querySelectorAll(".tab").forEach(t => t.addEventListener("click", () => go(t.dataset.go)));

/* AC temp buttons */
let temp = 21;
function showTemp() { document.getElementById("acTemp").textContent = temp; setDial(temp, true); }
document.getElementById("tUp").addEventListener("click", () => { temp = Math.min(30, temp + 1); showTemp(); });
document.getElementById("tDown").addEventListener("click", () => { temp = Math.max(16, temp - 1); showTemp(); });

/* device & automation toggles (visual) */
document.querySelectorAll(".dev").forEach(d => d.addEventListener("click", () => { d.classList.toggle("on"); gsap.fromTo(d, { scale: .96 }, { scale: 1, duration: .3, ease: "back.out(2)" }); }));
document.querySelectorAll(".auto").forEach(a => a.addEventListener("click", () => a.classList.toggle("on")));
document.querySelectorAll(".mode").forEach(m => m.addEventListener("click", () => { document.querySelectorAll(".mode").forEach(x => x.classList.remove("is-on")); m.classList.add("is-on"); }));

/* boot */
function boot() {
  gsap.set(".dial-fill", { drawSVG: "0% 0%" });
  if (!REDUCED) {
    gsap.from(".app-copy .reveal, .app-copy", { y: 30, autoAlpha: 0, duration: .8, stagger: .1 });
    gsap.from(".phone", { y: 40, autoAlpha: 0, duration: .9, ease: "power3.out" });
  }
  gsap.to("#progress", { scaleX: 1, ease: "none", scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: .3 } });
  animateScreen("home");
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot); else window.addEventListener("load", boot);
