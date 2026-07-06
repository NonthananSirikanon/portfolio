# Project Gallery + Lightbox Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the overlapping "Polaroid pile" project collage with a non-overlapping grid gallery whose images reveal progressively as the user scrolls (GSAP ScrollTrigger `scrub`), and let clicking any image open it full-size in a lightbox with prev/next navigation.

**Architecture:** `components/ui/ProjectCollage.tsx` is deleted and replaced by `components/ui/ProjectGallery.tsx`: 1 image renders one tilted `MediaSlot`-backed card (pixel-identical to the original pre-collage look); 2–4 images render a non-overlapping `grid grid-cols-2` layout. Every image's clip-path reveal is driven by one `ScrollTrigger`-scrubbed GSAP timeline per gallery instance (not the old one-shot IntersectionObserver reveal). Clicking any image calls an `onImageClick(index)` prop owned by `ProjectRow`, which opens a new `components/ui/Lightbox.tsx` — a `createPortal`-rendered full-screen modal with prev/next arrows, Escape/backdrop/X close, and body-scroll lock.

**Tech Stack:** Next.js 14, React 18, TypeScript 5.5, Tailwind CSS, GSAP 3.12 + `@gsap/react`'s `useGSAP` + `ScrollTrigger` (already registered in `lib/gsap.ts`). No test runner — verification is `npx tsc --noEmit` plus manual dev-server checks.

## Global Constraints

- 1-image projects must render pixel-identical to the original pre-collage look (same border/shadow/rotate/label logic) — per spec.
- 2–4 images render as a non-overlapping grid, never stacked/overlapping, no per-card rotation (per spec).
- Image reveal is `ScrollTrigger`-**scrubbed** (continuous, tied to scroll position, reversible), not a one-shot trigger — per spec. Put `scrollTrigger` on the top-level `gsap.timeline()`, never on a child tween within it (gsap-scrolltrigger skill: "Do Not" section).
- Do not combine `scrub` and `toggleActions` on the same ScrollTrigger (gsap-scrolltrigger skill).
- `prefersReduced()`: skip the scrub reveal (show images fully revealed immediately) and skip the lightbox's fade/scale transition (instant show) — per spec.
- Lightbox: rendered via `createPortal(..., document.body)` — required because `useTilt` applies `transform` (via `rotationX`/`rotationY`) to the gallery container, which makes it a containing block for `position: fixed` descendants; portaling avoids that entirely (per spec's Architecture section).
- Lightbox: `z-[9999]` (above `Nav`'s `z-[1000]` and `Grain`'s `z-[9998]`) — per spec.
- Lightbox locks background scroll while open, and closes via X button, backdrop click, or Escape — per spec.
- No focus-trap, no pinch/pan, no swipe gestures, no thumbnail strip inside the lightbox — explicitly out of scope per spec's Non-goals.
- `ProjectRow`'s existing text-content (`[data-row-content]`) one-shot fade-in reveal is unchanged — only the image reveal mechanism changes.

---

## File Structure

- **Delete** `components/ui/ProjectCollage.tsx` (fully replaced).
- **Create** `components/ui/ProjectGallery.tsx` — renders 1 image or a 2–4 image grid; owns the ScrollTrigger-scrubbed reveal; calls `onImageClick(index)` on click.
- **Create** `components/ui/Lightbox.tsx` — portal-rendered full-screen image viewer with prev/next/close.
- **Modify** `components/sections/ProjectRow.tsx` — swap `ProjectCollage` for `ProjectGallery`, drop the old `[data-media-fill]` reveal logic, add `activeIndex` state and render `<Lightbox>` conditionally.

---

### Task 1: Create the `Lightbox` component

**Files:**
- Create: `components/ui/Lightbox.tsx`

**Interfaces:**
- Consumes: `gsap`, `useGSAP`, `prefersReduced` from `@/lib/gsap`; `ProjectMedia` type from `@/types/content`; `createPortal` from `react-dom`; `Image` from `next/image`.
- Produces:
  ```ts
  interface LightboxProps {
    images: ProjectMedia[];
    index: number;
    onClose: () => void;
    onNavigate: (nextIndex: number) => void;
  }
  export function Lightbox(props: LightboxProps): ReactPortal
  ```
  This component is self-contained — it does not depend on `ProjectGallery` and can be built and typechecked independently of Task 2.

- [ ] **Step 1: Write the component**

Create `components/ui/Lightbox.tsx`:

```tsx
"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useGSAP, gsap, prefersReduced } from "@/lib/gsap";
import type { ProjectMedia } from "@/types/content";

interface LightboxProps {
  images: ProjectMedia[];
  index: number;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

/**
 * Full-screen image viewer, portaled to document.body so it's never
 * clipped by an ancestor's transform (e.g. ProjectGallery's tilt effect).
 */
export function Lightbox({ images, index, onClose, onNavigate }: LightboxProps) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const media = images[index];

  // Lock background scroll while the lightbox is mounted.
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Escape closes; arrow keys navigate (when there's more than one image).
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (images.length > 1 && e.key === "ArrowLeft") {
        onNavigate((index - 1 + images.length) % images.length);
      }
      if (images.length > 1 && e.key === "ArrowRight") {
        onNavigate((index + 1) % images.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [index, images.length, onClose, onNavigate]);

  // Fade the backdrop and scale+fade the image in — re-runs on every
  // index change too, giving prev/next a small crossfade.
  useGSAP(
    () => {
      if (prefersReduced()) {
        gsap.set(backdropRef.current, { opacity: 1 });
        gsap.set(imageRef.current, { opacity: 1, scale: 1 });
        return;
      }
      gsap.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power2.out" });
      gsap.fromTo(
        imageRef.current,
        { opacity: 0, scale: 0.92 },
        { opacity: 1, scale: 1, duration: 0.35, ease: "power3.out" }
      );
    },
    { dependencies: [index], scope: backdropRef }
  );

  return createPortal(
    <div
      ref={backdropRef}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-ink/90 p-8"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute right-6 top-6 flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-paper text-xl text-paper"
      >
        ✕
      </button>

      {images.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onNavigate((index - 1 + images.length) % images.length);
          }}
          aria-label="Previous image"
          className="absolute left-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border-[1.5px] border-paper text-2xl text-paper md:left-8"
        >
          ←
        </button>
      )}

      <div ref={imageRef} className="relative h-[80vh] w-[min(1100px,90vw)]" onClick={(e) => e.stopPropagation()}>
        {media.src ? (
          <Image src={media.src} alt={media.alt} fill className="object-contain" sizes="90vw" />
        ) : (
          <div className={`h-full w-full ${media.dark ? "stripe-ink" : "stripe-paper"}`} />
        )}
      </div>

      {images.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onNavigate((index + 1) % images.length);
          }}
          aria-label="Next image"
          className="absolute right-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border-[1.5px] border-paper text-2xl text-paper md:right-8"
        >
          →
        </button>
      )}
    </div>,
    document.body
  );
}
```

- [ ] **Step 2: Run the type checker**

Run: `npx tsc --noEmit`
Expected: No errors reported for `components/ui/Lightbox.tsx`. (Other files may still error until later tasks land — that's expected.)

- [ ] **Step 3: Commit**

```bash
git add components/ui/Lightbox.tsx
git commit -m "Add Lightbox component for full-size image viewing"
```

---

### Task 2: Replace `ProjectCollage` with `ProjectGallery`

**Files:**
- Delete: `components/ui/ProjectCollage.tsx`
- Create: `components/ui/ProjectGallery.tsx`

**Interfaces:**
- Consumes: `MediaSlot` from `components/ui/MediaSlot.tsx` (unchanged props: `media`, `className?`, `style?`, `fillClassName?`, `labelClassName?`); `gsap`, `useGSAP`, `ScrollTrigger` (via `lib/gsap.ts`'s registration), `prefersReduced` from `@/lib/gsap`; `Accent`, `ProjectMedia` types from `@/types/content`.
- Produces:
  ```ts
  interface ProjectGalleryProps {
    media: ProjectMedia[];
    accent: Accent;
    rotate: number;
    className?: string;
    onImageClick: (index: number) => void;
  }
  export const ProjectGallery: React.ForwardRefExoticComponent<
    ProjectGalleryProps & React.RefAttributes<HTMLElement>
  >
  ```
  The forwarded ref is `HTMLElement` (not `HTMLDivElement`) because the single-image branch's root element is a `<button>` and the multi-image branch's root is a `<div>` — both are valid `HTMLElement`s, and `ProjectRow`'s `useTilt` hook is already generic over `HTMLElement`. `ProjectRow` (Task 3) changes its local ref from `useRef<HTMLDivElement>` to `useRef<HTMLElement>` to match.

- [ ] **Step 1: Delete the old file**

Run: `git rm components/ui/ProjectCollage.tsx`

- [ ] **Step 2: Write the new component**

Create `components/ui/ProjectGallery.tsx`:

```tsx
"use client";

import { forwardRef, useRef } from "react";
import { useGSAP, gsap, prefersReduced } from "@/lib/gsap";
import { MediaSlot } from "@/components/ui/MediaSlot";
import type { Accent, ProjectMedia } from "@/types/content";

const SHADOW: Record<Accent, string> = {
  ink: "shadow-hard-lg",
  pink: "shadow-hard-pink",
  lime: "shadow-hard-lime",
};

interface ProjectGalleryProps {
  media: ProjectMedia[];
  accent: Accent;
  rotate: number;
  className?: string;
  onImageClick: (index: number) => void;
}

/**
 * Renders a project's screenshots. A single image renders as one tilted
 * card (unchanged legacy look). 2-4 images render as a non-overlapping
 * grid. Every image's clip-path reveal is scrubbed to scroll position via
 * a single ScrollTrigger-driven timeline per gallery instance. Clicking
 * any image reports its index via onImageClick (the parent owns the
 * lightbox).
 */
export const ProjectGallery = forwardRef<HTMLElement, ProjectGalleryProps>(
  function ProjectGallery({ media, accent, rotate, className = "", onImageClick }, forwardedRef) {
    const containerRef = useRef<HTMLElement | null>(null);

    const setContainerRef = (el: HTMLElement | null) => {
      containerRef.current = el;
      if (typeof forwardedRef === "function") forwardedRef(el);
      else if (forwardedRef) forwardedRef.current = el;
    };

    // Hooks must run unconditionally on every render (Rules of Hooks), so
    // this reveal setup runs before the single-vs-grid branch below, for
    // both cases alike.
    useGSAP(
      () => {
        const fills = containerRef.current?.querySelectorAll<HTMLElement>("[data-media-fill]");
        if (!fills || !fills.length) return;

        if (prefersReduced()) {
          gsap.set(fills, { clipPath: "inset(0% 0% 0% 0%)" });
          return;
        }

        gsap.set(fills, { clipPath: "inset(100% 0% 0% 0%)" });
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 88%",
            end: "top 45%",
            scrub: 0.6,
          },
        });
        fills.forEach((el, i) => {
          tl.to(el, { clipPath: "inset(0% 0% 0% 0%)", ease: "none" }, i * 0.2);
        });
      },
      { dependencies: [media.length], scope: containerRef }
    );

    if (media.length === 1) {
      return (
        <button
          type="button"
          onClick={() => onImageClick(0)}
          ref={setContainerRef}
          className={`block w-full text-left border-[1.5px] border-ink ${className} ${SHADOW[accent]}`}
          style={{ rotate: `${rotate}deg` }}
        >
          <MediaSlot
            media={media[0]}
            className="h-full w-full"
            labelClassName={media[0].dark ? "bg-pink text-ink" : "bg-ink text-paper"}
          />
        </button>
      );
    }

    return (
      <div ref={setContainerRef} className="grid grid-cols-2 gap-3">
        {media.map((m, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onImageClick(i)}
            className={`block overflow-hidden text-left border-[1.5px] border-ink ${className} ${SHADOW[accent]} ${
              media.length === 3 && i === 2 ? "col-span-2" : ""
            }`}
          >
            <MediaSlot
              media={m}
              className="h-full w-full"
              labelClassName={m.dark ? "bg-pink text-ink" : "bg-ink text-paper"}
            />
          </button>
        ))}
      </div>
    );
  }
);
```

- [ ] **Step 3: Run the type checker**

Run: `npx tsc --noEmit`
Expected: No errors reported for `components/ui/ProjectGallery.tsx`. Errors will remain in `components/sections/ProjectRow.tsx` (it still imports the now-deleted `ProjectCollage`) — that's expected until Task 3.

- [ ] **Step 4: Commit**

```bash
git add -A components/ui/ProjectCollage.tsx components/ui/ProjectGallery.tsx
git commit -m "Replace ProjectCollage with ProjectGallery (grid + scroll-scrub reveal)"
```

---

### Task 3: Wire `ProjectGallery` + `Lightbox` into `ProjectRow`

**Files:**
- Modify: `components/sections/ProjectRow.tsx`

**Interfaces:**
- Consumes: `ProjectGallery` (Task 2) — props `{ media: ProjectMedia[]; accent: Accent; rotate: number; className?: string; onImageClick: (index: number) => void }`, ref type `HTMLElement`. `Lightbox` (Task 1) — props `{ images: ProjectMedia[]; index: number; onClose: () => void; onNavigate: (nextIndex: number) => void }`.

- [ ] **Step 1: Replace the file contents**

Replace the full contents of `components/sections/ProjectRow.tsx` with:

```tsx
"use client";

import { useRef, useState } from "react";
import { useGSAP, gsap, prefersReduced } from "@/lib/gsap";
import { useReveal } from "@/hooks/useReveal";
import { useTilt } from "@/hooks/useTilt";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { ProjectGallery } from "@/components/ui/ProjectGallery";
import { Lightbox } from "@/components/ui/Lightbox";
import type { Project } from "@/types/content";

interface ProjectRowProps {
  project: Project;
  isLast?: boolean;
}

export function ProjectRow({ project, isLast }: ProjectRowProps) {
  const row = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLElement>(null);
  useTilt(media, 9);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Only the text content fades in on scroll (one-shot, IntersectionObserver-
  // based). Image reveal is owned by ProjectGallery's own scroll-scrubbed
  // ScrollTrigger, not by this row-level reveal.
  useGSAP(
    () => {
      if (prefersReduced()) return;
      const content = row.current?.querySelector("[data-row-content]");
      if (content) gsap.set(content, { opacity: 0, y: 54 });
    },
    { scope: row }
  );

  useReveal(row, () => {
    const content = row.current?.querySelector("[data-row-content]");
    if (content) gsap.to(content, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" });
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

      <ProjectGallery
        ref={media}
        media={project.media}
        accent={project.accent}
        rotate={project.rotate}
        className="h-[clamp(220px,34vw,440px)]"
        onImageClick={setActiveIndex}
      />

      {activeIndex !== null && (
        <Lightbox
          images={project.media}
          index={activeIndex}
          onClose={() => setActiveIndex(null)}
          onNavigate={setActiveIndex}
        />
      )}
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
git commit -m "Wire ProjectGallery and Lightbox into ProjectRow"
```

---

### Task 4: Manually verify in the dev server

**Files:**
- Temporarily modify (not committed): `content/projects.ts`

**Interfaces:**
- None (verification only).

- [ ] **Step 1: Start the dev server**

Run: `npm run dev`
Expected: Compiles with no errors; server listening on `http://localhost:3000`.

- [ ] **Step 2: Check the single-image projects are unchanged**

Load `http://localhost:3000#projects`. Confirm every currently single-image project renders exactly as before: one tilted card, same border/shadow/rotate, same caption label, and scrolling slowly through it shows the image progressively uncovering (clip-path wipe) rather than a one-shot pop-in.

- [ ] **Step 3: Temporarily give a project 3 images to test the grid + lightbox**

Edit `content/projects.ts` — change the `feedback-widget` project's `media` line to (using files already present in `public/images/`):

```ts
    media: [
      { src: "/images/miniproject.png", label: "SHOT_1.PNG", alt: "Website Feedback Widget UI" },
      { src: "/images/me1.png", label: "SHOT_2.PNG", alt: "Website Feedback Widget UI" },
      { src: "/images/me2.png", label: "SHOT_3.PNG", alt: "Website Feedback Widget UI" },
    ],
```

Save and let the dev server hot-reload.

- [ ] **Step 4: Verify the non-overlapping grid layout**

Confirm the `feedback-widget` row now shows 2 images side-by-side on the first row and the 3rd image spanning the full width below (`col-span-2`) — no overlap, no rotation on any of the 3 cards.

- [ ] **Step 5: Verify the scroll-scrubbed reveal**

Scroll slowly up and down through that row. Confirm each image's clip-path wipe tracks your scroll position directly (not a one-shot animation) — pausing mid-scroll should pause the reveal at that exact point, and scrolling back up should re-cover the images.

- [ ] **Step 6: Verify the lightbox**

Click each of the 3 images in turn and confirm the lightbox opens full-screen showing that exact image, with left/right arrow buttons. Click the arrows and confirm they cycle through the 3 images and wrap around (next from the 3rd goes to the 1st). Confirm the background page cannot scroll while the lightbox is open. Close it three different ways (X button, click on the dark backdrop, Escape key) and confirm each works.

- [ ] **Step 7: Verify reduced-motion fallback**

In the browser devtools rendering panel, enable "Emulate CSS media feature prefers-reduced-motion: reduce", then reload. Confirm the `feedback-widget` images are fully visible immediately (no scroll-scrub animation), and opening the lightbox shows the image instantly with no fade/scale transition. Turn the emulation back off afterward.

- [ ] **Step 8: Revert the temporary test data**

Run: `git diff content/projects.ts`
Expected: Shows the 3-image test change from Step 3.

Run: `git checkout -- content/projects.ts`
Expected: `content/projects.ts` reverts to its last-committed state (`git diff content/projects.ts` now shows no changes).

- [ ] **Step 9: Final full-project type check**

Run: `npx tsc --noEmit`
Expected: PASS with no errors (confirms the revert in Step 8 didn't leave the file in a broken state).

No commit for this task — it's verification-only and the temporary edit is reverted in Step 8.
