# Project Collage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let each project in the Projects section show 1–4 images as a tilted "Polaroid pile" that fans out on hover/tap and collapses back, instead of always showing exactly one screenshot slot.

**Architecture:** `Project.media` changes from a single `ProjectMedia` object to a `ProjectMedia[]` array (1–4 items). A new `components/ui/ProjectCollage.tsx` renders that array: a single item renders exactly like today's `MediaSlot` (no behavior change); 2+ items render a stack of `MediaSlot` cards positioned with GSAP, animated to spread on hover (fine pointer) / tap (touch) and collapse on leave / second tap. `ProjectRow` swaps its direct `MediaSlot` usage for `ProjectCollage` and updates its scroll-reveal query from `querySelector` to `querySelectorAll` (since a collage can contain multiple `[data-media-fill]` elements).

**Tech Stack:** Next.js 14 (App Router), React 18, TypeScript 5.5, Tailwind CSS, GSAP 3.12 + `@gsap/react`'s `useGSAP`. No test runner in this repo — verification is `npx tsc --noEmit` plus manual checks in the dev server (`npm run dev`), matching the project's existing testing approach.

## Global Constraints

- No lightbox / full-screen viewer — fan-out spread is the only "reveal" interaction (per spec).
- No drag-to-reorder interaction (per spec).
- Single-image projects must look and behave exactly as they do today (per spec).
- Respect `prefersReduced()` (from `lib/gsap.ts`): when reduced motion is requested, all images in a multi-image project must be visible without relying on hover/tap animation (per spec).
- Interaction branches on `finePointer()` (from `lib/gsap.ts`): hover fan/collapse on fine pointers, tap-to-toggle on coarse pointers — mirrors the existing pattern in `components/sections/Hero.tsx` and `hooks/useTilt.ts`.
- Reuse the existing `MediaSlot` component (`components/ui/MediaSlot.tsx`) for every card — do not duplicate its placeholder-stripe / `next/image` logic.
- Fixed, hand-picked offset tables for idle stack and fan-out positions — no `Math.random()` in render (avoids hydration/layout jitter, per spec).

---

## File Structure

- **Modify** `types/content.ts` — `Project.media: ProjectMedia` → `Project.media: ProjectMedia[]`.
- **Modify** `content/projects.ts` — wrap each project's existing `media: {...}` in a one-element array; add a comment showing how to add up to 4 images.
- **Create** `components/ui/ProjectCollage.tsx` — new component owning the stack/fan-out rendering and interaction.
- **Modify** `components/sections/ProjectRow.tsx` — use `ProjectCollage` instead of `MediaSlot`; update the reveal-animation queries to `querySelectorAll`.

---

### Task 1: Update the `Project` type and migrate `content/projects.ts`

**Files:**
- Modify: `types/content.ts:38-49` (the `Project` interface)
- Modify: `content/projects.ts` (all 5 project entries)

**Interfaces:**
- Produces: `Project.media` is now `ProjectMedia[]` (array, 1–4 items, ordered back-to-front — the last item is the top/front card). Every other `Project` field is unchanged. `ProjectMedia` itself (`src?`, `label`, `alt`, `dark?`) is unchanged.

- [ ] **Step 1: Change the `media` field's type**

In `types/content.ts`, find the `Project` interface and change this line:

```ts
  media: ProjectMedia;
```

to:

```ts
  media: ProjectMedia[]; // 1–4 items, back-to-front order (last item is the top/front card)
```

- [ ] **Step 2: Run the type checker to see the now-expected migration errors**

Run: `npx tsc --noEmit`
Expected: FAIL — errors in `content/projects.ts` and `components/sections/ProjectRow.tsx` because `media` is used as a single object in both places. This confirms the type change took effect; both call sites get fixed in this task and Task 3.

- [ ] **Step 3: Migrate `content/projects.ts` to arrays**

Replace the full contents of `content/projects.ts` with:

```ts
import type { Project } from "@/types/content";

// Drop real screenshots into /public/images and set `media[n].src` to swap
// the striped placeholders for actual images. Each project supports 1–4
// images — add more objects to the array (up to 4) to show a tilted
// Polaroid-style stack that fans out on hover/tap. Example with 3 images:
//
// media: [
//   { label: "SHOT_1.PNG", alt: "..." },
//   { label: "SHOT_2.PNG", alt: "..." },
//   { label: "SHOT_3.PNG", alt: "..." },
// ],
export const projects: Project[] = [
  {
    id: "feedback-widget",
    index: "01",
    title: "Website Feedback Widget",
    description:
      "A visual feedback platform that lets teams leave comments directly on live websites — streamlining design reviews and collaboration.",
    tech: ["Next.js", "TypeScript", "Tailwind", "PostgreSQL"],
    href: "#",
    status: "in-progress",
    media: [{ label: "SAAS_SCREENSHOT.PNG", alt: "Website Feedback Widget UI" }],
    accent: "ink",
    rotate: -0.6,
  },
  {
    id: "contract",
    index: "02",
    title: "Online Contract Management",
    description:
      "An internal e-contract platform for SCG — creating, managing and tracking recurring contracts through a modern, responsive interface.",
    tech: ["React", "TypeScript", "REST API"],
    href: "#",
    media: [{ label: "CONTRACT_UI.PNG", alt: "Contract management UI", dark: true }],
    accent: "pink",
    rotate: 0.7,
  },
  {
    id: "erp",
    index: "03",
    title: "ERP Dashboard Redesign",
    description:
      "Redesigned the UI/UX of an enterprise ERP system — improving usability, responsive layouts and the overall user experience.",
    tech: ["React", "TypeScript", "Figma"],
    href: "#",
    media: [{ label: "DASHBOARD.PNG", alt: "ERP dashboard UI" }],
    accent: "lime",
    rotate: -0.5,
  },
  {
    id: "thailand-headlines",
    index: "04",
    title: "Thailand Headlines App",
    description:
      "Multilingual mobile interfaces for delivering news content — with a focus on performance and a smooth reading experience.",
    tech: ["Flutter", "Firebase"],
    href: "#",
    media: [{ label: "MOBILE_APP.PNG", alt: "Thailand Headlines mobile app", dark: true }],
    accent: "pink",
    rotate: 0.6,
  },
  {
    id: "roblox-siam-conquest",
    index: "05",
    title: "Roblox Siam Conquest",
    description:
      "A strategy card game on Roblox — custom gameplay systems, UI, animations and a modular architecture.",
    tech: ["Roblox Studio", "Luau", "Rojo"],
    href: "#",
    media: [{ label: "GAME_CAPTURE.PNG", alt: "Roblox Siam Conquest gameplay" }],
    accent: "lime",
    rotate: -0.7,
  },
];
```

- [ ] **Step 4: Confirm `content/projects.ts` no longer errors**

Run: `npx tsc --noEmit`
Expected: Remaining errors are only in `components/sections/ProjectRow.tsx` (fixed in Task 3). No errors reported for `content/projects.ts`.

- [ ] **Step 5: Commit**

```bash
git add types/content.ts content/projects.ts
git commit -m "Change Project.media to an array of 1-4 images"
```

---

### Task 2: Create `ProjectCollage` component

**Files:**
- Create: `components/ui/ProjectCollage.tsx`

**Interfaces:**
- Consumes: `MediaSlot` from `components/ui/MediaSlot.tsx` (props: `media: ProjectMedia`, `className?`, `style?`, `fillClassName?`, `labelClassName?`; forwards `ref` to its root `<div>`). `gsap`, `useGSAP`, `prefersReduced`, `finePointer` from `@/lib/gsap`. `Accent`, `ProjectMedia` types from `@/types/content`.
- Produces: `ProjectCollage` component, `forwardRef<HTMLDivElement, ProjectCollageProps>` where:
  ```ts
  interface ProjectCollageProps {
    media: ProjectMedia[];
    accent: Accent;
    rotate: number;
    className?: string;
  }
  ```
  The forwarded ref attaches to the outer container `<div>` (single-image case: attaches directly to the `MediaSlot`'s root `<div>`, identical to today's behavior) — this is what `ProjectRow` uses for `useTilt` and its `querySelectorAll("[data-media-fill]")` reveal query.

- [ ] **Step 1: Write the component**

Create `components/ui/ProjectCollage.tsx`:

```tsx
"use client";

import { forwardRef, useRef } from "react";
import { useGSAP, gsap, prefersReduced, finePointer } from "@/lib/gsap";
import { MediaSlot } from "@/components/ui/MediaSlot";
import type { Accent, ProjectMedia } from "@/types/content";

const SHADOW: Record<Accent, string> = {
  ink: "shadow-hard-lg",
  pink: "shadow-hard-pink",
  lime: "shadow-hard-lime",
};

// Fixed per-index idle offsets so the pile looks hand-placed but never
// jitters between renders (deliberately no Math.random() in render).
const STACK_OFFSETS = [
  { x: -10, y: 6, rotate: -6 },
  { x: 8, y: -4, rotate: 4 },
  { x: -6, y: -8, rotate: -8 },
  { x: 10, y: 4, rotate: 5 },
];

// Fan-out spread positions, indexed by `media.length - 2` (2, 3, or 4 cards).
const FAN_OFFSETS: { x: number; y: number; rotate: number }[][] = [
  [
    { x: -70, y: 0, rotate: -8 },
    { x: 70, y: 0, rotate: 8 },
  ],
  [
    { x: -100, y: 10, rotate: -10 },
    { x: 0, y: -20, rotate: 0 },
    { x: 100, y: 10, rotate: 10 },
  ],
  [
    { x: -120, y: 14, rotate: -12 },
    { x: -40, y: -18, rotate: -4 },
    { x: 40, y: -18, rotate: 4 },
    { x: 120, y: 14, rotate: 12 },
  ],
];

interface ProjectCollageProps {
  media: ProjectMedia[];
  accent: Accent;
  rotate: number;
  className?: string;
}

/**
 * Renders a project's screenshots. A single image renders as one tilted
 * MediaSlot card (unchanged legacy look). 2-4 images render as a stacked
 * pile that fans out on hover (fine pointer) or tap (touch), and collapses
 * back on mouse-leave / a second tap.
 */
export const ProjectCollage = forwardRef<HTMLDivElement, ProjectCollageProps>(
  function ProjectCollage({ media, accent, rotate, className = "" }, forwardedRef) {
    const containerRef = useRef<HTMLDivElement>(null);
    const cardsRef = useRef<HTMLDivElement[]>([]);
    const fannedRef = useRef(false);
    cardsRef.current = [];

    // Hooks must run unconditionally on every render (Rules of Hooks), so
    // the single-vs-stack branch below only decides what to *return* —
    // every hook call above it runs regardless of `media.length`.
    const isStack = media.length > 1;
    const fanOffsets = isStack ? FAN_OFFSETS[media.length - 2] : [];

    const applyOffsets = (offsets: typeof STACK_OFFSETS, animate: boolean, spread: boolean) => {
      cardsRef.current.forEach((card, i) => {
        const o = offsets[i];
        if (!o) return;
        const vars = { x: o.x, y: o.y, rotate: o.rotate, scale: spread ? 1.04 : 1 };
        if (animate) {
          gsap.to(card, { ...vars, duration: 0.55, ease: spread ? "back.out(1.6)" : "power3.out" });
        } else {
          gsap.set(card, vars);
        }
      });
    };

    // Place cards in their idle stack. Under reduced motion, place them in
    // their fanned positions permanently so every image stays visible
    // without relying on a hover/tap animation. No-ops for single-image
    // projects (isStack is false, cardsRef stays empty).
    useGSAP(
      () => {
        if (!isStack) return;
        if (prefersReduced()) {
          applyOffsets(fanOffsets, false, true);
        } else {
          applyOffsets(STACK_OFFSETS, false, false);
        }
      },
      { dependencies: [media.length], scope: containerRef }
    );

    if (media.length === 1) {
      return (
        <MediaSlot
          ref={forwardedRef}
          media={media[0]}
          className={`${className} border-[1.5px] border-ink ${SHADOW[accent]}`}
          style={{ rotate: `${rotate}deg` }}
          labelClassName={media[0].dark ? "bg-pink text-ink" : "bg-ink text-paper"}
        />
      );
    }

    const setFanned = (spread: boolean) => {
      if (prefersReduced()) return;
      fannedRef.current = spread;
      applyOffsets(spread ? fanOffsets : STACK_OFFSETS, true, spread);
    };

    return (
      <div
        ref={(el) => {
          containerRef.current = el;
          if (typeof forwardedRef === "function") forwardedRef(el);
          else if (forwardedRef) forwardedRef.current = el;
        }}
        className={`relative ${className}`}
        onPointerEnter={() => finePointer() && setFanned(true)}
        onPointerLeave={() => finePointer() && setFanned(false)}
        onClick={() => !finePointer() && setFanned(!fannedRef.current)}
      >
        {media.map((m, i) => (
          <MediaSlot
            key={i}
            ref={(el) => {
              if (el) cardsRef.current[i] = el;
            }}
            media={m}
            className={`absolute inset-0 border-[1.5px] border-ink ${SHADOW[accent]}`}
            style={{ zIndex: i }}
            labelClassName={
              i === media.length - 1 ? (m.dark ? "bg-pink text-ink" : "bg-ink text-paper") : "hidden"
            }
          />
        ))}
      </div>
    );
  }
);
```

- [ ] **Step 2: Run the type checker**

Run: `npx tsc --noEmit`
Expected: No errors reported for `components/ui/ProjectCollage.tsx`. (Errors in `ProjectRow.tsx` still expected until Task 3.)

- [ ] **Step 3: Commit**

```bash
git add components/ui/ProjectCollage.tsx
git commit -m "Add ProjectCollage component for multi-image project stacks"
```

---

### Task 3: Wire `ProjectCollage` into `ProjectRow`

**Files:**
- Modify: `components/sections/ProjectRow.tsx`

**Interfaces:**
- Consumes: `ProjectCollage` from Task 2 (`components/ui/ProjectCollage.tsx`), props `{ media: ProjectMedia[]; accent: Accent; rotate: number; className?: string }`, ref forwards to the outer collage container.

- [ ] **Step 1: Replace the file contents**

Replace the full contents of `components/sections/ProjectRow.tsx` with:

```tsx
"use client";

import { useRef } from "react";
import { useGSAP, gsap, prefersReduced } from "@/lib/gsap";
import { useReveal } from "@/hooks/useReveal";
import { useTilt } from "@/hooks/useTilt";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { ProjectCollage } from "@/components/ui/ProjectCollage";
import type { Project } from "@/types/content";

interface ProjectRowProps {
  project: Project;
  isLast?: boolean;
}

export function ProjectRow({ project, isLast }: ProjectRowProps) {
  const row = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLDivElement>(null);
  useTilt(media, 9);

  // Hide up-front (no flash), then reveal on scroll-in via IntersectionObserver.
  // A collage can render more than one `[data-media-fill]` node (one per
  // stacked image), so both queries below use querySelectorAll.
  useGSAP(
    () => {
      if (prefersReduced()) return;
      const content = row.current?.querySelector("[data-row-content]");
      const fill = media.current?.querySelectorAll("[data-media-fill]");
      if (content) gsap.set(content, { opacity: 0, y: 54 });
      if (fill?.length) gsap.set(fill, { clipPath: "inset(100% 0% 0% 0%)" });
    },
    { scope: row }
  );

  useReveal(row, () => {
    const content = row.current?.querySelector("[data-row-content]");
    const fill = media.current?.querySelectorAll("[data-media-fill]");
    if (content) gsap.to(content, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" });
    if (fill?.length) gsap.to(fill, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power3.out" });
  });

  return (
    <div
      ref={row}
      className={`grid grid-cols-1 gap-7 border-t-[1.5px] border-ink py-11 ${
        isLast ? "border-b-[1.5px]" : ""
      }`}
    >
      <div data-row-content className="flex flex-col gap-7">
        <div className="flex flex-wrap items-start justify-between gap-[30px]">
          <div className="min-w-[280px] flex-1">
            <div className="flex items-baseline gap-4">
              <span className="font-display text-[22px] font-semibold opacity-35">{project.index}</span>
              <h3 className="font-display text-h3 font-semibold">{project.title}</h3>
              {project.status === "in-progress" && (
                <span className="rounded-full border-[1.5px] border-ink bg-lime px-[10px] py-1 text-[11px] font-semibold uppercase tracking-[0.06em]">
                  In Progress
                </span>
              )}
            </div>
            <p className="mt-4 max-w-[52ch] text-[clamp(15px,1.2vw,18px)] leading-[1.55] text-inkbody">
              {project.description}
            </p>
            <div className="mt-[18px] flex flex-wrap gap-2">
              {project.tech.map((t) => (
                <span
                  key={t}
                  className="rounded-md border border-ink px-[10px] py-1 font-mono text-[12px]"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          {project.href && (
            <MagneticButton
              href={project.href}
              external={project.href.startsWith("http")}
              className="shrink-0 gap-2 rounded-full border-[1.5px] border-ink px-[22px] py-3 text-[14px] font-semibold"
            >
              View <span className="text-[16px]">↗</span>
            </MagneticButton>
          )}
        </div>
      </div>

      <ProjectCollage
        ref={media}
        media={project.media}
        accent={project.accent}
        rotate={project.rotate}
        className="h-[clamp(220px,34vw,440px)]"
      />
    </div>
  );
}
```

- [ ] **Step 2: Run the type checker**

Run: `npx tsc --noEmit`
Expected: PASS with no errors anywhere in the project.

- [ ] **Step 3: Commit**

```bash
git add components/sections/ProjectRow.tsx
git commit -m "Use ProjectCollage in ProjectRow instead of a single MediaSlot"
```

---

### Task 4: Manually verify in the dev server

**Files:**
- Temporarily modify (not committed): `content/projects.ts`

**Interfaces:**
- None (verification only — no new interfaces).

- [ ] **Step 1: Start the dev server**

Run: `npm run dev`
Expected: Compiles with no errors; server listening on `http://localhost:3000`.

- [ ] **Step 2: Check single-image projects are unchanged**

Load `http://localhost:3000#projects` in a browser. Confirm every project (all 5 currently have exactly one `media` entry) renders exactly as it did before this change: one tilted card with its striped placeholder (or real image if `src` is set) and its mono-font caption label, same shadow color per `accent`.

- [ ] **Step 3: Temporarily give a project 3 images to test the collage**

Edit `content/projects.ts` — change the `feedback-widget` project's `media` line to (using the real files already present in `public/images/`):

```ts
    media: [
      { src: "/images/miniproject.png", label: "SHOT_1.PNG", alt: "Website Feedback Widget UI" },
      { src: "/images/me1.png", label: "SHOT_2.PNG", alt: "Website Feedback Widget UI" },
      { label: "SHOT_3.PNG", alt: "Website Feedback Widget UI" },
    ],
```

Save, let the dev server hot-reload, and reload the Projects section in the browser.

- [ ] **Step 4: Verify the stacked idle state**

Confirm the `feedback-widget` row now shows a small tilted pile of 3 cards (2 real photos + 1 striped placeholder) offset and rotated slightly from each other, with only the frontmost (3rd) card showing a caption label.

- [ ] **Step 5: Verify hover fan-out (desktop / mouse)**

With a mouse, hover over the pile. Confirm all 3 cards animate outward into a spread fan (visibly separated, each at its own rotation), then move the mouse away and confirm they animate back into the tight stack.

- [ ] **Step 6: Verify tap-to-toggle (touch / narrow viewport)**

Using the browser devtools device toolbar (or an actual touch device) in a mobile-width viewport, tap the pile once — confirm it fans out. Tap again — confirm it collapses back.

- [ ] **Step 7: Verify reduced-motion fallback**

In the browser devtools rendering panel, enable "Emulate CSS media feature prefers-reduced-motion: reduce", then reload the page. Confirm the `feedback-widget` collage shows all 3 images spread out statically (no stacked pile, no hover/tap animation needed to see any of them). Turn the emulation back off afterward.

- [ ] **Step 8: Revert the temporary test data**

Run: `git diff content/projects.ts`
Expected: Shows the 3-image test change from Step 3.

Run: `git checkout -- content/projects.ts`
Expected: `content/projects.ts` reverts to the single-image version committed in Task 1 (`git diff content/projects.ts` now shows no changes).

- [ ] **Step 9: Final full-project type check**

Run: `npx tsc --noEmit`
Expected: PASS with no errors (confirms the revert in Step 8 didn't leave the file in a broken state).

No commit for this task — it's verification-only and the temporary edit is reverted in Step 8.
