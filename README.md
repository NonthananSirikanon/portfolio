# Collage Portfolio — Next.js Starter

Production scaffold of the approved **Collage Portfolio** direction: warm-paper
editorial + scrapbook collage, big Clash Display type, lime/pink accents, GSAP +
Lenis motion. **Do not redesign** — this reproduces the prototype; extend it
section by section.

Stack: **Next.js (App Router) · TypeScript · Tailwind CSS · GSAP + ScrollTrigger ·
Lenis · Framer Motion (reserved for micro-UI)**.

---

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
```

`npm install` generates `next-env.d.ts` automatically. Node 18.18+ recommended.

---

## What's included

Fully wired and rendering — the complete one-page site:

- **Global** — `SmoothScroll` (Lenis ↔ ScrollTrigger), `Grain` overlay, `Nav`.
- **Hero** — split-word mask reveal, floating collage with mouse + scroll
  parallax, magnetic CTAs, accent blob.
- **Marquee** — infinite, scroll-velocity reactive, themeable.
- **About** — collage card grid, clip-revealed portrait with 3D tilt, stats.
- **Skills** — grouped `Tag`s with staggered pop-in, parallax "STACK" watermark.
- **Projects** — maps all 5 projects → `ProjectRow` (clip-path image reveal,
  3D hover tilt, magnetic link, labeled placeholder media).
- **Experience** — scroll-drawn timeline rail, revealed milestones, bobbing
  "Present" dot.
- **Contact** — giant split headline, magnetic email, social pills, footer
  marquee.

---

## Project structure

```
app/            layout.tsx, page.tsx, globals.css
components/
  layout/       SmoothScroll, Grain, Nav
  sections/     Hero, Marquee, About, Skills, Projects, ProjectRow, Experience, TimelineItem, Contact
  ui/           SplitText, Tag, MediaSlot, MagneticButton, Reveal
hooks/          useReveal (IntersectionObserver), useReducedMotion, useMagnetic, useTilt, useParallax, useIsomorphicLayoutEffect
lib/            gsap.ts (plugin reg + helpers), animations.ts (timeline factories), smoothScroll.ts
content/        profile, projects, skills, experience   ← edit these to update the site
types/          content.ts
```

**To update portfolio content, edit the typed arrays in `/content` — no JSX changes needed.**
Drop real screenshots into `public/images/` and set `media.src` in `content/projects.ts`
to replace the striped placeholders.

---

## Animation architecture

Motion is kept out of markup. Components render semantic DOM + refs; all GSAP
lives in hooks (`useMagnetic`, `useTilt`, `useParallax`) and the timeline
factories in `lib/animations.ts` (`wordsReveal`, `fadeUp`, `tagPop`, `clipReveal`,
`parallax`, `drawLine`). Every effect runs inside `useGSAP` so cleanup/revert is
automatic and scoped to the component.

- **Entrance reveals use IntersectionObserver** (`useReveal`), not ScrollTrigger.
  This makes headings/cards immune to late-loading webfonts shifting layout
  height — the bug that previously left lower sections stuck hidden. ScrollTrigger
  is still used for scrub effects (parallax, timeline draw) and marquee velocity.

- **Reduced motion** — every effect early-returns on `prefers-reduced-motion`;
  Lenis is disabled; content renders in its final visible state.
- **Touch devices** — pointer effects (`useMagnetic`, `useTilt`, hero parallax)
  are gated behind `matchMedia("(pointer: fine)")`.
- **Fonts** — `document.fonts.ready → ScrollTrigger.refresh()` keeps trigger
  positions correct after webfonts load.

---

## Extending

All sections are built. To add or reorder, edit `app/page.tsx`. Reuse the
primitives: `SplitText` (headings), `Reveal` (fade-up wrapper), `Tag`,
`MediaSlot`, `MagneticButton`, `Marquee`, and the hooks (`useReveal`,
`useTilt`, `useParallax`, `useMagnetic`).

---

## Prototype → code mapping

| Prototype `data-*` | React equivalent |
|---|---|
| `data-hero-line` / `data-reveal-lines` | `<SplitText>` + `wordsReveal` (revealed via `useReveal`) |
| `data-reveal` | `useReveal` + `gsap.to` (see `ProjectRow`) |
| `data-tag` | `<Tag animated>` + `tagPop` |
| `data-img-reveal` | `<MediaSlot>` + `clipReveal` |
| `data-parallax data-speed` | `useParallax(ref, speed)` |
| `data-tilt` | `useTilt(ref)` |
| `data-magnetic` | `<MagneticButton>` / `useMagnetic` |
| `data-timeline-line` | `drawLine` |
| `data-marquee data-dir` | `<Marquee dir>` |
| `data-depth` (hero floats) | mouse-parallax effect in `Hero` |

---

## Deploy

Push to GitHub and import on **Vercel** — zero config. Add real images to
`public/images/` before shipping and run `npm run build` to verify.
