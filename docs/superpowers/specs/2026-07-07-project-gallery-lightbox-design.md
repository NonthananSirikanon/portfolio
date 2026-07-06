# Project Gallery + Lightbox — Replace Stacked Collage

## Problem

The current `ProjectCollage` component (added in a previous session) renders 2–4 project images as an overlapping tilted "Polaroid pile" that fans out on hover/tap. The user tried it with real images and doesn't like the overlapping look. They want:

1. Images laid out side-by-side, never overlapping.
2. Each image to progressively reveal as the user scrolls — tied continuously to scroll position (scrub), not a one-shot trigger.
3. Clicking any image to open it full-size in a lightbox, with arrows to browse the other images in that project.

This spec replaces `ProjectCollage` (component + interaction model) — the stacked-pile / fan-out-on-hover design is fully removed, not layered on top of.

## Goals

- 1 image: renders exactly as it originally did before any collage work — one tilted card, same classNames, same rotation.
- 2–4 images: render as a non-overlapping 2-column grid (2 images = 2 cols × 1 row; 3 images = 2 cols row 1 + 1 full-width row 2; 4 images = 2×2). No per-card rotation in the grid case — clean and flat.
- Every image's reveal (a clip-path wipe, reusing the existing visual style) is driven by GSAP ScrollTrigger with `scrub`, tied continuously to the row's scroll position — not a one-shot "reveal once visible" trigger. Images in a multi-image grid reveal with a slight stagger so they uncover one after another as the user scrolls, and reverse cleanly on scroll-up.
- Clicking any image (single or grid) opens a full-screen lightbox showing that image at full size.
- The lightbox shows left/right arrow controls to move to the project's other images (hidden/disabled when there's only 1). Closes via an X button, clicking the backdrop, or pressing Escape.
- While the lightbox is open, background page scroll is locked.
- Respects `prefersReduced()`: scroll-scrub reveal is skipped (images render fully visible immediately); the lightbox's open/close transition has no fade/scale animation (instant show/hide) — but the lightbox itself, and its arrow/close interactions, still work under reduced motion.

## Non-goals

- No focus-trap cycling inside the lightbox (Escape/backdrop/X/arrows cover the needed interactions; full modal a11y focus management is out of scope for this pass).
- No pinch-to-zoom or pan inside the lightbox image.
- No swipe-gesture navigation on touch (click/tap the arrow buttons works on touch too, since they're regular buttons).
- No thumbnail strip inside the lightbox — only prev/next arrows.
- Text content reveal (title, description, tech tags) is unchanged — it keeps its existing one-shot IntersectionObserver fade-in from `ProjectRow`. Only the image reveal mechanism changes.

## Component Changes

### `components/ui/ProjectCollage.tsx` → renamed `components/ui/ProjectGallery.tsx`

The stacked-pile implementation (STACK_OFFSETS, FAN_OFFSETS, hover/tap fan logic, `finePointer()`-gated pointer handlers) is deleted entirely and replaced with:

- **Layout:** 1 image renders one `MediaSlot` with the same className/style/labelClassName the original `ProjectRow` used directly (`border-[1.5px] border-ink ${SHADOW[accent]}`, `style={{ rotate: '${rotate}deg' }}`). 2+ images render a `grid grid-cols-2 gap-3` wrapper; the last image gets `col-span-2` when the count is odd (i.e. 3 images), so it fills the leftover slot on its own row. Every grid cell is a plain `<button>` (for click-to-open + native keyboard/click semantics) wrapping a `MediaSlot` sized via `h-full w-full` (not `absolute inset-0` — this is a flow grid now, not a stack, so no risk of the earlier `relative`/`absolute` Tailwind-cascade bug repeating).
- **Scroll-scrubbed reveal:** On mount, a GSAP `ScrollTrigger`-scrubbed timeline is built once per gallery instance (inside `useGSAP`, scoped to the gallery's container ref, with `dependencies: [media.length]`). It sets each image's `[data-media-fill]` layer to `clipPath: inset(100% 0% 0% 0%)` initially, and tweens each to `inset(0% 0% 0% 0%)`, positioned in the timeline with a small per-index offset (so multi-image grids reveal left-to-right / top-to-bottom as the row scrolls through). The `ScrollTrigger` config: `trigger` = the gallery container, `start: "top 88%"`, `end: "top 45%"`, `scrub: 0.6`. Under `prefersReduced()`, skip the ScrollTrigger entirely and `gsap.set` every fill to the fully-revealed clip-path immediately.
- **Click-to-open:** Each grid cell / the single-image card is a `<button type="button">` with an `onClick` that calls a `openLightbox(index)` callback passed down from `ProjectRow` (or owned locally — see Architecture below) with that image's index.

### `components/ui/Lightbox.tsx` (new)

A single reusable modal, rendered via `createPortal(..., document.body)` so it's never clipped by an ancestor's `transform` (the row's `useTilt` hook applies `rotationX/rotationY` to the gallery's container via inline GSAP styles, which — per the CSS spec — turns that element into a containing block for any `position: fixed` descendant; portaling to `document.body` sidesteps this entirely).

- Props: `images: ProjectMedia[]`, `index: number`, `onClose: () => void`, `onNavigate: (nextIndex: number) => void`.
- Renders a fixed, full-viewport dark backdrop (`fixed inset-0 z-[9999] bg-ink/90`) with the active image centered (`next/image` with `fill` inside a bounded, `object-contain` box — so the image scales to fit the viewport without cropping, unlike the `object-cover` crop used everywhere else in this codebase's `MediaSlot`).
- Close controls: an X button (top-right), clicking the backdrop itself (not the image), and an Escape keydown listener (attached/removed in a `useEffect` while the lightbox is mounted).
- Prev/next arrow buttons, rendered only when `images.length > 1`; clicking wraps around (`(index - 1 + images.length) % images.length` / `(index + 1) % images.length`).
- Body scroll lock: on mount, sets `document.body.style.overflow = "hidden"`; restores the previous value on unmount (cleanup function).
- Open/close transition: fades the backdrop and scales+fades the image in via `gsap.fromTo` in a `useGSAP` effect that runs on mount (opacity 0→1 backdrop, scale 0.92→1 + opacity 0→1 image). Under `prefersReduced()`, skip the tween — `gsap.set` directly to the final state. There is no separate close *animation*; per the spec's non-goals this stays simple — `onClose` unmounts the component immediately (no animated exit), which is consistent with how the rest of this codebase handles reduced-motion/simplicity trade-offs (e.g. `ProjectRow`'s existing reveal has no animated "hide again" either).

### `components/sections/ProjectRow.tsx` (edit)

- Swap the `ProjectCollage` import/usage for `ProjectGallery`.
- Remove the `[data-media-fill]` half of its existing `useGSAP`/`useReveal` logic (the `querySelectorAll("[data-media-fill]")` calls and their `gsap.set`/`gsap.to`) — media reveal is now fully owned by `ProjectGallery` via its own scrubbed `ScrollTrigger`, not by `ProjectRow`'s one-shot IntersectionObserver reveal. `ProjectRow` keeps its `[data-row-content]` reveal untouched (title/description/tags still fade in once, as today).
- `useTilt(media, 9)` stays as-is, applied to `ProjectGallery`'s forwarded container ref.

## Architecture / Data Flow

- `ProjectRow` owns lightbox open state (`useState<number | null>`) since it already owns the row's local refs/effects — passes `openLightbox`/`activeIndex` down to `ProjectGallery`, and renders `<Lightbox>` conditionally (when `activeIndex !== null`) as a sibling in its own JSX (the portal target is `document.body` regardless of where in the React tree it's rendered, so this placement is just for state ownership clarity, not DOM position).
- `ProjectGallery` calls `onImageClick(index)` (prop from `ProjectRow`) instead of managing lightbox state itself — keeps `ProjectGallery` focused purely on rendering + scroll-reveal, and `Lightbox` fully decoupled/reusable (it only needs `images`/`index`/`onClose`/`onNavigate`, no knowledge of `ProjectRow` or grid layout).
- `Lightbox`'s `onNavigate` callback is provided by `ProjectRow` too (it just updates the same `activeIndex` state).

## Error Handling / Edge Cases

- `media.length === 0`: not a supported/expected case, same accepted content-authoring invariant as before (no runtime guard added).
- Reduced motion: covered above — scroll reveal and lightbox transitions both skip animation, but all interactions (click, arrows, Escape, backdrop-close) still function normally.
- Missing `src` on any image (still showing the striped placeholder in the grid): clicking it still opens the lightbox; `Lightbox` renders `next/image` directly when `src` is present, and — since it needs `object-contain` sizing that `MediaSlot` doesn't support, so `MediaSlot` itself can't be reused here — a plain `div` with the same `stripe-ink`/`stripe-paper` utility classes `MediaSlot` uses for its placeholder, keeping the visual language consistent (a small, intentional duplication of styling only, not logic).
- Keyboard: Escape always closes regardless of motion preference (a basic interaction necessity, not "motion").

## Testing / Verification

Same approach as prior work on this codebase — no test runner is configured, so:

- `npx tsc --noEmit` after each task.
- Manual dev-server verification: confirm 1-image projects render unchanged; give a project 3 real test images (already available under `/public/images/`) and confirm the 2-col grid layout, the scroll-scrub reveal (scrolling slowly shows the images uncovering progressively, and scrolling back up re-covers them), clicking any image opens the lightbox at the right index, arrows cycle correctly and wrap around, Escape/backdrop/X all close it, and background scroll is locked while it's open. Also check `prefers-reduced-motion: reduce` shows images fully revealed immediately and the lightbox opens/closes without a fade/scale animation.
- Revert any temporary multi-image test data before final commit, same as before.
