/* Baytna Smart — GSAP animations
   Uses: core tweens/eases/stagger, timeline, ScrollTrigger, DrawSVGPlugin,
   SplitText, MotionPathPlugin, gsap.matchMedia (reduced-motion). */

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, MotionPathPlugin, SplitText, ScrollToPlugin);
gsap.defaults({ ease: "power3.out", duration: 0.8 });

const SVGNS = "http://www.w3.org/2000/svg";
const ORIGIN = { x: 310, y: 250 };
const COLORS = ["#16A6A6", "#34C759", "#5FD0FF", "#7BE8B0"];

/* ---------- build DOM (runs once, regardless of motion pref) ---------- */
function buildParticles() {
  const wrap = document.getElementById("particles");
  for (let i = 0; i < 30; i++) {
    const p = document.createElement("div");
    p.className = "p";
    const s = gsap.utils.random(2, 6);
    gsap.set(p, {
      width: s, height: s,
      left: gsap.utils.random(0, 100) + "%",
      top: gsap.utils.random(0, 100) + "%",
      backgroundColor: gsap.utils.random(COLORS),
      opacity: gsap.utils.random(0.2, 0.6)
    });
    wrap.appendChild(p);
  }
}

const NODES = [];
function buildNetwork() {
  const gNodes = document.getElementById("nodes");
  const gLinks = document.getElementById("links");
  const gPackets = document.getElementById("packets");
  const gRings = document.getElementById("rings");
  const N = 8, rx = 218, ry = 150;
  for (let i = 0; i < N; i++) {
    const ang = (i / N) * Math.PI * 2 - Math.PI / 2 + 0.12 * Math.sin(i);
    const nx = ORIGIN.x + Math.cos(ang) * rx * (0.82 + 0.18 * Math.sin(i * 1.7));
    const ny = ORIGIN.y + Math.sin(ang) * ry * (0.82 + 0.18 * Math.cos(i * 1.3));
    const col = i % 2 ? "#34C759" : "#16A6A6";

    const line = document.createElementNS(SVGNS, "line");
    line.setAttribute("x1", ORIGIN.x); line.setAttribute("y1", ORIGIN.y);
    line.setAttribute("x2", nx); line.setAttribute("y2", ny);
    line.setAttribute("stroke", "#1f6f7e"); line.setAttribute("stroke-width", "1.6");
    line.setAttribute("opacity", "0.6"); line.classList.add("net-link");
    gLinks.appendChild(line);

    const node = document.createElementNS(SVGNS, "circle");
    node.setAttribute("cx", nx); node.setAttribute("cy", ny);
    node.setAttribute("r", i % 3 === 0 ? 9 : 7);
    node.setAttribute("fill", col); node.classList.add("net-node");
    gNodes.appendChild(node);

    const pk = document.createElementNS(SVGNS, "circle");
    pk.setAttribute("cx", ORIGIN.x); pk.setAttribute("cy", ORIGIN.y);
    pk.setAttribute("r", "3.5"); pk.setAttribute("fill", "#7BE8B0");
    pk.classList.add("net-packet");
    pk._n = { nx, ny };
    gPackets.appendChild(pk);
    NODES.push({ node, line, pk, nx, ny });
  }
  for (let r = 0; r < 3; r++) {
    const ring = document.createElementNS(SVGNS, "circle");
    ring.setAttribute("cx", ORIGIN.x); ring.setAttribute("cy", ORIGIN.y);
    ring.setAttribute("r", 60); ring.setAttribute("fill", "none");
    ring.setAttribute("stroke", "#16A6A6"); ring.setAttribute("stroke-width", "2");
    ring.classList.add("net-ring");
    gRings.appendChild(ring);
  }
}

function buildBars() {
  const wrap = document.getElementById("bars");
  for (let i = 0; i < 22; i++) {
    const b = document.createElement("div");
    b.className = "bar";
    b.style.height = (30 + 60 * (0.5 + 0.5 * Math.sin(i * 0.5))) + "%";
    wrap.appendChild(b);
  }
}

/* counts a number element from 0 → data-count */
function countUp(el) {
  const target = parseFloat(el.dataset.count);
  const dec = +(el.dataset.dec || 0);
  const o = { v: 0 };
  gsap.to(o, {
    v: target, duration: 1.6, ease: "power2.out",
    onUpdate() { el.textContent = dec ? o.v.toFixed(dec) : Math.round(o.v).toLocaleString(); }
  });
}

/* ---------- animated experience ---------- */
function animated() {
  // initial hidden states
  gsap.set(".net-node", { scale: 0, transformOrigin: "center", autoAlpha: 0 });
  gsap.set(".net-packet", { autoAlpha: 0 });
  gsap.set(".net-ring", { autoAlpha: 0 });
  gsap.set(["#house path"], { drawSVG: 0 });
  gsap.set(".net-link", { drawSVG: 0 });
  gsap.set(".brand-mark path", { drawSVG: 0 });
  gsap.set([".eyebrow", ".hero-btns", ".hero-stats"], { y: 24, autoAlpha: 0 });
  gsap.set(".headline .ln", { yPercent: 116 });

  // SplitText on the sub-paragraph (masked lines) — safe, no gradient clip
  const subSplit = SplitText.create(".sub", { type: "lines", mask: "lines" });
  gsap.set(subSplit.lines, { yPercent: 110, autoAlpha: 0 });

  const tl = gsap.timeline();
  tl.to(".brand-mark path", { drawSVG: "0% 100%", duration: 0.9, stagger: 0.12 }, 0)
    .to("#house path", { drawSVG: "0% 100%", duration: 1.1, stagger: 0.12 }, 0.2)
    .from("#h-core", { scale: 0, transformOrigin: "center", ease: "back.out(2)", duration: 0.5 }, "-=0.3")
    .to(".headline .ln", { yPercent: 0, duration: 1.0, stagger: 0.12, ease: "power4.out" }, 0.35)
    .to(".eyebrow", { y: 0, autoAlpha: 1, duration: 0.6 }, 0.3)
    .to(".net-node", { scale: 1, autoAlpha: 1, duration: 0.6, stagger: { each: 0.07, from: "random" }, ease: "back.out(2)" }, 0.7)
    .to(".net-link", { drawSVG: "0% 100%", duration: 0.7, stagger: 0.06 }, 0.7)
    .to(subSplit.lines, { yPercent: 0, autoAlpha: 1, duration: 0.7, stagger: 0.12 }, 0.95)
    .to(".hero-btns", { y: 0, autoAlpha: 1, duration: 0.7 }, 1.15)
    .to(".hero-stats", { y: 0, autoAlpha: 1, duration: 0.7, onStart() { document.querySelectorAll(".hero-stats .num").forEach(countUp); } }, 1.3);

  // ── looping ambient animations ──
  // wifi pulse rings (staggered, infinite)
  gsap.fromTo(".net-ring", { attr: { r: 60 }, autoAlpha: 0.6 }, {
    attr: { r: 235 }, autoAlpha: 0, duration: 3, ease: "sine.out", repeat: -1, stagger: 1
  });

  // data packets travelling house → device, looping
  NODES.forEach((d, i) => {
    gsap.fromTo(d.pk,
      { attr: { cx: ORIGIN.x, cy: ORIGIN.y }, autoAlpha: 0 },
      {
        attr: { cx: d.nx, cy: d.ny }, autoAlpha: 1,
        duration: gsap.utils.random(1.6, 2.6), ease: "power1.inOut",
        repeat: -1, repeatDelay: 0.4, delay: 1.4 + i * 0.18,
        onRepeat() { gsap.set(d.pk, { autoAlpha: 1 }); }
      });
  });

  // gentle node float
  gsap.to(".net-node", {
    y: "random(-9,9)", x: "random(-6,6)", duration: "random(2,3.5)",
    repeat: -1, yoyo: true, ease: "sine.inOut", stagger: { each: 0.1, from: "random" }
  });
  // whole house breathing glow
  gsap.to("#house", { scale: 1.015, transformOrigin: "center", duration: 2.4, repeat: -1, yoyo: true, ease: "sine.inOut" });

  // floating particles drift
  gsap.utils.toArray(".particles .p").forEach((p) => {
    gsap.to(p, {
      x: "random(-40,40)", y: "random(-50,50)", duration: "random(6,12)",
      repeat: -1, yoyo: true, ease: "sine.inOut"
    });
  });

  // ── ScrollTrigger reveals ── (cards handled separately by batch)
  gsap.utils.toArray(".reveal:not(.card)").forEach((el) => {
    gsap.from(el, {
      y: 40, autoAlpha: 0, duration: 0.9,
      scrollTrigger: { trigger: el, start: "top 85%", toggleActions: "play none none reverse" }
    });
  });
  // stagger the step cards together
  ScrollTrigger.batch(".card", {
    start: "top 88%",
    onEnter: (els) => gsap.from(els, { y: 50, autoAlpha: 0, stagger: 0.12, duration: 0.8, overwrite: true })
  });

  // big savings counter on scroll
  ScrollTrigger.create({
    trigger: ".bigcount", start: "top 85%", once: true,
    onEnter: () => countUp(document.querySelector(".bigcount .num"))
  });

  // animated savings bars
  gsap.set(".bars .bar", { scaleY: 0 });
  ScrollTrigger.create({
    trigger: "#bars", start: "top 85%", once: true,
    onEnter: () => {
      gsap.to(".bars .bar", { scaleY: 1, duration: 0.9, stagger: 0.04, ease: "power2.out",
        onComplete() {
          gsap.to(".bars .bar", {
            scaleY: "random(0.4,1)", duration: "random(1.2,2.2)",
            repeat: -1, yoyo: true, ease: "sine.inOut", stagger: { each: 0.06, from: "center" }
          });
        }
      });
    }
  });

  // hero visual subtle parallax
  gsap.to(".hero-visual", {
    yPercent: -12,
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 }
  });

  // smooth-scroll nav links
  gsap.utils.toArray('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length > 1 && document.querySelector(id)) {
        e.preventDefault();
        gsap.to(window, { duration: 1, ease: "power2.inOut", scrollTo: { y: id, offsetY: 60 } });
      }
    });
  });
}

/* ---------- reduced motion: show everything, no movement ---------- */
function staticView() {
  gsap.set([".brand-mark path", "#house path", ".net-link"], { drawSVG: "0% 100%" });
  gsap.set([".net-node", ".net-ring", ".eyebrow", ".sub", ".hero-btns", ".hero-stats", ".reveal", ".bars .bar"],
    { autoAlpha: 1, scale: 1, y: 0, scaleY: 1 });
  document.querySelectorAll(".num").forEach((el) => {
    const dec = +(el.dataset.dec || 0);
    el.textContent = dec ? parseFloat(el.dataset.count).toFixed(dec) : el.dataset.count;
  });
}

/* ---------- boot ---------- */
function boot() {
  buildParticles();
  buildNetwork();
  buildBars();
  // show GSAP version in footer
  const f = document.querySelector(".footer .mono");
  if (f) f.textContent = "GSAP " + gsap.version + " · demo";

  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: reduce)", () => { staticView(); });
  mm.add("(prefers-reduced-motion: no-preference)", () => { animated(); return () => {}; });
}

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(boot);
} else {
  window.addEventListener("load", boot);
}
