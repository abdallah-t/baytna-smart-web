# Baytna Smart — Marketing Website

The front-end marketing site for **Baytna Smart**, an affordable retrofit
smart-home service for Bahrain & the GCC ("Smarter home, lower bills.").

Static site — **no build step**. Plain HTML/CSS/JS with [GSAP](https://gsap.com)
(vendored), Manim-rendered ambient background videos, and a live WebGL liquid-metal
logo. Dark/light theme with persisted preference, and optional mobile haptics.

## Pages

| File | Purpose |
|------|---------|
| `index.html` | Landing page — hero, how-it-works, hardware, savings calculator, pricing, testimonials, FAQ, contact |
| `app.html` | Interactive multi-screen phone mock of the Baytna app |
| `showroom.html` | "Motion lab" — GSAP animation showroom |

## Structure

```
.
├── index.html · app.html · showroom.html
├── css/            tokens.css (design tokens + theming), site.css, app.css
├── js/             theme.js · liquid.js · haptics.js · site.js · app-demo.js
├── vendor/gsap/    GSAP core + plugins (vendored, free since the Webflow acquisition)
├── media/
│   ├── anim/       ambient background videos (mp4/webm) + posters, per theme
│   ├── img/        hardware product photos (dark + light variants), hero, og
│   ├── logo/       liquid-logo WebGL mask
│   └── brand/      favicon + brand marks
└── vercel.json     long-cache headers for /media and /vendor
```

## Local development

Any static server works (relative paths, no bundler):

```bash
python3 -m http.server 8000
# then open http://localhost:8000/index.html
```

## Deploy to Vercel

This repo is a zero-config static site. Either:

- **Dashboard:** Import the GitHub repo at [vercel.com/new](https://vercel.com/new).
  Framework Preset = **Other**, Build Command = *(none)*, Output Directory = `./`.
- **CLI:** `npm i -g vercel && vercel` from the repo root.

No environment variables or build configuration are required.

## Notes

- The liquid-metal logo renders live via WebGL2 (true transparency in all modern
  browsers, including Safari). A precomputed mask lives at `media/logo/liquid_mask.png`.
- Haptics use the iOS Taptic "switch" trick + the Web Vibration API and are a
  progressive enhancement (mobile only).
- Theme + haptics preferences persist in `localStorage`.
