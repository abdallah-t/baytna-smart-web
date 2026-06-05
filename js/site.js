/* Baytna Smart — landing animations & interactions (GSAP) */
gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, DrawSVGPlugin, SplitText, Flip);
gsap.defaults({ ease: "power3.out", duration: 0.8 });

const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const SVGNS = "http://www.w3.org/2000/svg";
const NODES = [];

/* ---------- ambient video backgrounds (theme-matched, lazy, paused off-screen) ---------- */
function setupVideoBgs() {
  const theme = () => window.BaytnaTheme();
  const wraps = gsap.utils.toArray(".vbg");
  wraps.forEach(w => {
    const scene = w.dataset.scene;
    // poster immediately to avoid blank/CLS
    w.style.backgroundImage = `url(media/anim/${scene}_${theme()}.jpg)`;
    w.style.backgroundSize = "cover";
    w.style.backgroundPosition = "center";
    if (REDUCED) return; // reduced motion: keep static poster only
    let vid = null;
    const make = () => {
      if (vid) return;
      vid = document.createElement("video");
      vid.muted = true; vid.loop = true; vid.playsInline = true; vid.autoplay = true;
      vid.setAttribute("aria-hidden", "true");
      vid.poster = `media/anim/${scene}_${theme()}.jpg`;
      vid.src = `media/anim/${scene}_${theme()}.mp4`;
      w.appendChild(vid);
      vid.play().catch(() => {});
    };
    ScrollTrigger.create({
      trigger: w.parentElement, start: "top bottom", end: "bottom top",
      onToggle: self => { if (self.isActive) { make(); vid && vid.play().catch(() => {}); } else { vid && vid.pause(); } }
    });
    w._reload = () => { // on theme change
      w.style.backgroundImage = `url(media/anim/${scene}_${theme()}.jpg)`;
      if (vid) { vid.poster = `media/anim/${scene}_${theme()}.jpg`; vid.src = `media/anim/${scene}_${theme()}.mp4`; vid.play().catch(() => {}); }
    };
  });
  window.addEventListener("themechange", () => {
    wraps.forEach(w => w._reload && w._reload());
    const ls = document.getElementById("lifestyle");
    if (ls) ls.src = `media/img/hero-${window.BaytnaTheme()}.png`;
  });
  // initial lifestyle image per theme
  const ls = document.getElementById("lifestyle");
  if (ls) ls.src = `media/img/hero-${theme()}.png`;
}

/* ---------- liquid-metal logos (hero + nav): live WebGL2 shader, true transparency ---------- */
function setupLiquidLogos() {
  if (window.BaytnaLiquid) window.BaytnaLiquid.init();
}

/* ---------- hardware photos swap dark/light with the theme ---------- */
function setupHwTheme() {
  const imgs = gsap.utils.toArray(".bento .hw img");
  function apply() {
    const light = window.BaytnaTheme() === "light";
    imgs.forEach(img => {
      const base = img.getAttribute("src").replace("_light", "").replace(/\.jpg$/, "");
      img.src = light ? base + "_light.jpg" : base + ".jpg";
    });
  }
  apply();
  window.addEventListener("themechange", apply);
}

/* ---------- hero connected-home network (legacy SVG; no-op when absent) ---------- */
function buildNetwork() {
  if (!document.getElementById("net")) return;
  const O = { x: 310, y: 250 }, N = 8, rx = 218, ry = 150;
  const gN = document.getElementById("nodes"), gL = document.getElementById("links"),
    gP = document.getElementById("packets"), gR = document.getElementById("rings");
  for (let i = 0; i < N; i++) {
    const ang = (i / N) * Math.PI * 2 - Math.PI / 2 + 0.12 * Math.sin(i);
    const nx = O.x + Math.cos(ang) * rx * (0.82 + 0.18 * Math.sin(i * 1.7));
    const ny = O.y + Math.sin(ang) * ry * (0.82 + 0.18 * Math.cos(i * 1.3));
    const line = document.createElementNS(SVGNS, "line");
    line.setAttribute("x1", O.x); line.setAttribute("y1", O.y); line.setAttribute("x2", nx); line.setAttribute("y2", ny);
    line.setAttribute("stroke", "#1f6f7e"); line.setAttribute("stroke-width", "1.6"); line.setAttribute("opacity", ".6");
    line.classList.add("net-link"); gL.appendChild(line);
    const node = document.createElementNS(SVGNS, "circle");
    node.setAttribute("cx", nx); node.setAttribute("cy", ny); node.setAttribute("r", i % 3 === 0 ? 9 : 7);
    node.setAttribute("fill", i % 2 ? "#34C759" : "#16A6A6"); node.classList.add("net-node"); gN.appendChild(node);
    const pk = document.createElementNS(SVGNS, "circle");
    pk.setAttribute("cx", O.x); pk.setAttribute("cy", O.y); pk.setAttribute("r", "3.5"); pk.setAttribute("fill", "#7BE8B0");
    pk.classList.add("net-packet"); gP.appendChild(pk);
    NODES.push({ node, line, pk, nx, ny, O });
  }
  for (let r = 0; r < 3; r++) {
    const ring = document.createElementNS(SVGNS, "circle");
    ring.setAttribute("cx", O.x); ring.setAttribute("cy", O.y); ring.setAttribute("r", 60);
    ring.setAttribute("fill", "none"); ring.setAttribute("stroke", "#16A6A6"); ring.setAttribute("stroke-width", "2");
    ring.classList.add("net-ring"); gR.appendChild(ring);
  }
}

function countUp(el) {
  const t = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), o = { v: 0 };
  gsap.to(o, { v: t, duration: 1.6, ease: "power2.out", onUpdate() { el.textContent = dec ? o.v.toFixed(dec) : Math.round(o.v).toLocaleString(); } });
}

/* ---------- hero intro ---------- */
function heroIntro() {
  if (REDUCED) {
    gsap.set([".headline .ln", ".eyebrow", ".sub", ".hero-btns", ".hero-stats", ".hero-liquid"], { clearProps: "all", autoAlpha: 1, yPercent: 0 });
    document.querySelectorAll(".hero-stats .num").forEach(countUp);
    return;
  }
  gsap.set([".eyebrow", ".hero-btns", ".hero-stats"], { y: 24, autoAlpha: 0 });
  gsap.set(".headline .ln", { yPercent: 116 });
  const sub = SplitText.create(".sub", { type: "lines", mask: "lines" });
  gsap.set(sub.lines, { yPercent: 110, autoAlpha: 0 });

  gsap.timeline()
    .from(".hero-liquid", { autoAlpha: 0, scale: .9, duration: 1.2, ease: "power3.out" }, .15)
    .to(".headline .ln", { yPercent: 0, duration: 1, stagger: .12, ease: "power4.out" }, .35)
    .to(".eyebrow", { y: 0, autoAlpha: 1, duration: .6 }, .3)
    .to(sub.lines, { yPercent: 0, autoAlpha: 1, duration: .7, stagger: .12 }, .95)
    .to(".hero-btns", { y: 0, autoAlpha: 1, duration: .7 }, 1.15)
    .to(".hero-stats", { y: 0, autoAlpha: 1, duration: .7, onStart() { document.querySelectorAll(".hero-stats .num").forEach(countUp); } }, 1.3);
}

/* ---------- scroll reveals (exclude hero, handled by intro) ---------- */
const GROUPED = ".steps .step, .bento .hw, .plans .plan, .quotes .quote, .faq .qa";
function reveals() {
  if (REDUCED) { gsap.set([".reveal", GROUPED], { autoAlpha: 1, y: 0 }); return; }
  // standalone reveals (exclude hero + grouped items, which the batch handles)
  gsap.utils.toArray(".reveal")
    .filter(el => !el.closest(".hero") && !el.matches(".step,.hw,.plan,.quote,.qa"))
    .forEach(el => gsap.from(el, { y: 40, autoAlpha: 0, duration: .8,
      scrollTrigger: { trigger: el, start: "top 92%", toggleActions: "play none none none" } }));
  // grids: set hidden once, reveal with a stagger via batch (no immediateRender conflict)
  gsap.set(GROUPED, { autoAlpha: 0, y: 46 });
  ScrollTrigger.batch(GROUPED, {
    start: "top 94%",
    onEnter: els => gsap.to(els, { y: 0, autoAlpha: 1, stagger: .08, duration: .7, ease: "power3.out", overwrite: true })
  });
}
/* keep ScrollTrigger positions correct as fonts / images / videos settle in */
function keepRefreshed() {
  const refresh = () => ScrollTrigger.refresh();
  window.addEventListener("load", refresh);
  document.querySelectorAll("img").forEach(im => { if (!im.complete) im.addEventListener("load", refresh, { once: true }); });
  [250, 800, 1600, 2600].forEach(t => setTimeout(refresh, t));
  refresh();
}

/* ---------- nav, progress, smooth scroll, marquee ---------- */
function chrome() {
  gsap.to("#progress", { scaleX: 1, ease: "none", scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: .3 } });
  ScrollTrigger.create({ start: "top -40", end: 99999, toggleClass: { targets: "#nav", className: "shrink" } });
  gsap.utils.toArray('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
    const id = a.getAttribute("href");
    if (id.length > 1 && document.querySelector(id)) { e.preventDefault(); gsap.to(window, { duration: 1, ease: "power2.inOut", scrollTo: { y: id, offsetY: 64 } }); }
  }));
  // seamless marquee
  const row = document.getElementById("mrow");
  if (row) { row.innerHTML += row.innerHTML; if (!REDUCED) gsap.to(row, { xPercent: -50, duration: 28, repeat: -1, ease: "none" }); }
}

/* ---------- savings calculator ---------- */
function calculator() {
  const size = document.getElementById("size"), acs = document.getElementById("acs"), bill = document.getElementById("bill");
  const sizeLabel = document.getElementById("sizeLabel"), acLabel = document.getElementById("acLabel"), billLabel = document.getElementById("billLabel");
  const saveNum = document.getElementById("saveNum"), barsWrap = document.getElementById("calcBars");
  const sizes = ["Studio", "1 bedroom", "2 bedroom", "Villa"];
  for (let i = 0; i < 12; i++) { const b = document.createElement("div"); b.className = "b"; b.style.height = (30 + Math.random() * 60) + "%"; barsWrap.appendChild(b); }
  const bars = barsWrap.querySelectorAll(".b");
  let cur = 0;
  function calc() {
    const s = +size.value, a = +acs.value, b = +bill.value;
    sizeLabel.textContent = sizes[s - 1]; acLabel.textContent = a; billLabel.textContent = b + " BHD";
    // illustrative: AC+heater are ~55% of bill; we trim 12–35% of that based on AC count & size
    const factor = Math.min(0.35, 0.12 + a * 0.025 + s * 0.015);
    const saving = Math.round(b * 0.55 * factor);
    gsap.to({ v: cur }, { v: saving, duration: .6, ease: "power2.out", onUpdate() { saveNum.textContent = Math.round(this.targets()[0].v); } });
    cur = saving;
    bars.forEach((bar, i) => gsap.to(bar, { scaleY: gsap.utils.clamp(0.18, 1, (0.3 + 0.7 * Math.sin(i + a)) * (saving / 80) + 0.3), duration: .5, ease: "power2.out", delay: i * 0.015 }));
  }
  [size, acs, bill].forEach(el => el.addEventListener("input", calc));
  gsap.set(bars, { scaleY: 0 });
  ScrollTrigger.create({ trigger: "#savings", start: "top 80%", once: true, onEnter: calc });
}

/* ---------- pricing toggle ---------- */
function pricing() {
  const btns = gsap.utils.toArray(".seg-btn"), pill = document.getElementById("segPill");
  function setMode(mode, animate) {
    btns.forEach(b => b.classList.toggle("is-active", b.dataset.mode === mode));
    gsap.to(pill, { x: mode === "monthly" ? "100%" : "0%", duration: animate ? .35 : 0, ease: "power3.out" });
    document.querySelectorAll(".plan").forEach(plan => {
      const amt = plan.querySelector(".amt"), per = plan.querySelector(".per");
      const val = amt.dataset[mode], perTxt = per.dataset[mode];
      if (animate) {
        gsap.timeline().to([amt, per], { autoAlpha: 0, y: -8, duration: .15 })
          .add(() => { amt.textContent = val; per.textContent = perTxt; })
          .to([amt, per], { autoAlpha: 1, y: 0, duration: .25 });
      } else { amt.textContent = val; per.textContent = perTxt; }
    });
  }
  btns.forEach(b => b.addEventListener("click", () => setMode(b.dataset.mode, true)));
  setMode("oneoff", false);
}

/* ---------- FAQ accordion (animate open) ---------- */
function faq() {
  document.querySelectorAll(".qa").forEach(d => {
    const body = d.querySelector(".qa-body");
    d.addEventListener("toggle", () => {
      if (d.open && !REDUCED) gsap.fromTo(body, { height: 0, autoAlpha: 0 }, { height: "auto", autoAlpha: 1, duration: .35, ease: "power2.out" });
    });
  });
}

/* ---------- contact form ---------- */
function form() {
  const f = document.getElementById("leadForm"), toast = document.getElementById("toast");
  if (!f) return;
  f.addEventListener("submit", e => {
    e.preventDefault();
    let ok = true, first = null;
    f.querySelectorAll("[required]").forEach(inp => {
      const bad = !inp.value.trim();
      inp.parentElement.classList.toggle("err", bad);
      if (bad && !first) first = inp; if (bad) ok = false;
    });
    if (!ok) { first && first.focus(); window.BaytnaHaptics && BaytnaHaptics.fire("error"); return; }
    window.BaytnaHaptics && BaytnaHaptics.fire("success");
    toast.textContent = "Thanks! We'll be in touch to book your assessment.";
    toast.classList.add("show");
    gsap.fromTo(toast, { y: 120, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .5, ease: "back.out(1.6)" });
    gsap.to(toast, { y: 120, autoAlpha: 0, delay: 3.4, duration: .4, onComplete: () => toast.classList.remove("show") });
    f.reset();
  });
}

/* ---------- boot ---------- */
function boot() {
  buildNetwork();
  setupLiquidLogos();
  setupHwTheme();
  setupVideoBgs();
  heroIntro();
  reveals();
  chrome();
  calculator();
  pricing();
  faq();
  form();
  keepRefreshed();
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot); else window.addEventListener("load", boot);
