# Project Collage — Multi-Image Display for Projects Section

## Problem

Each project in `content/projects.ts` currently has a single `media: ProjectMedia` slot, rendered by `MediaSlot` inside `ProjectRow`. The user wants to show 2–4 photos per project instead of one, styled as a tilted, overlapping stack ("collage") consistent with the site's hand-collaged, hard-shadow, sticker aesthetic — and animated with GSAP.

## Goals

- Support 1–4 images per project.
- Default (idle) state: images stacked in a tight, randomly-tilted pile (like a pile of Polaroids), matching the existing hard-border/hard-shadow visual language.
- Interaction: on hover (desktop, fine pointer) or tap (touch), the stack fans out into a spread/scattered arrangement, each photo visible and rotated to its own angle. On mouse-leave (desktop) or a second tap (touch), it collapses back into the stacked pile.
- Projects with only 1 image (or still on the placeholder) behave exactly as today — a single tilted card, no fan interaction.
- No lightbox / full-size viewer — the fan-out spread *is* the "reveal."
- Preserve existing scroll-in reveal animation (clip-path wipe) and reduced-motion behavior.

## Non-goals

- No lightbox or full-screen image viewer.
- No drag-to-reorder or drag-and-drop interaction.
- No image upload UI — images are still added by dropping files into `/public/images` and editing `content/projects.ts`.
- No changes to `About`/`Hero`/`Experience` photo handling (already shipped separately).

## Data Model Change

`types/content.ts`:

```ts
export interface Project {
  ...
  media: ProjectMedia[]; // 1–4 items. First item stays index 0 (back of stack); last item is the top/front card.
  ...
}
```

This is a breaking change from the current `media: ProjectMedia` (singular). `content/projects.ts` is updated so every existing project wraps its current single media object in a one-element array — visually unchanged until more images are added. A comment above the array explains how to add up to 4 images per project.

`ProjectMedia` itself (`src?`, `label`, `alt`, `dark?`) is unchanged.

## Components

### `components/ui/ProjectCollage.tsx` (new)

Replaces the direct `MediaSlot` usage inside `ProjectRow`. Responsibilities:

- Renders `project.media` as a stack of absolutely-positioned cards inside a `relative` container sized like the current media slot (`h-[clamp(220px,34vw,440px)]`).
- Each card is rendered via the existing `MediaSlot` component (reused as-is, one instance per image), positioned with a deterministic-but-varied base rotation/offset per index (e.g. index-based angle table: `-6deg, 3deg, -8deg, 5deg` + small x/y offsets) so the pile looks organic without layout shift between renders.
- Single-image projects (`media.length === 1`): render one `MediaSlot`, no fan logic, same look as today (this is effectively the existing behavior, just going through the new component for a single item).
- Multi-image projects (`media.length > 1`):
  - Idle: cards stacked tightly, front-to-back by array order (last item on top, receives the visible caption label).
  - Fan-out: GSAP tween (own `useGSAP`-based hook, following the pattern of `useTilt`/`useReveal`) animates each card to a distinct spread position/rotation/scale with a small stagger and `back.out` easing; collapse reverses the same tween.
  - Trigger: `pointerenter`/`pointerleave` on the container when `finePointer()` is true; `click`/`tap` toggle when it is not (mirrors the existing `finePointer()` branching already used in `Hero.tsx` and `useTilt`).
  - Respects `prefersReduced()` — when reduced motion is requested, skip the animated fan and just render cards in a static, slightly-offset grid-like arrangement (still shows all images, no motion).
- Keeps the existing scroll-in clip-path reveal: the outer collage container plays the same role `MediaSlot`'s wrapper did — `ProjectRow` continues to grab `[data-media-fill]` for the reveal tween, so each stacked `MediaSlot` still exposes that hook (unchanged, since we reuse `MediaSlot` verbatim).

### `components/sections/ProjectRow.tsx` (edit)

- Swap `<MediaSlot ref={media} media={project.media} .../>` for `<ProjectCollage ref={media} media={project.media} accent={project.accent} rotate={project.rotate} .../>`.
- `useTilt(media, 9)` (pointer-follow 3D tilt on the whole block) stays applied to the outer collage container, same as before.
- The `useReveal`/`useGSAP` clip-path logic in `ProjectRow` currently queries a single `[data-media-fill]`; since collage can contain multiple `MediaSlot`s (multiple `[data-media-fill]` elements), that selector call is updated to `querySelectorAll` and animate all of them together (was `querySelector`, becomes `querySelectorAll` + tween all).

## Data Flow

1. `content/projects.ts` supplies `media: ProjectMedia[]` per project (1–4 entries; entries after the first are commented-out placeholders the user fills in with real screenshots, same convention already used for `photo` fields in `profile.ts`/`experience.ts`).
2. `ProjectRow` passes the array + `accent`/`rotate` down to `ProjectCollage`.
3. `ProjectCollage` computes idle transforms per index, renders `MediaSlot` per image, and owns the fan/collapse interaction state (via a GSAP timeline, not React state, to keep it declarative-free like the rest of the codebase's animation hooks).

## Visual details

- Stack base offsets/rotations are small and hand-placed (not random per render, to avoid layout jitter/hydration mismatch) — a fixed lookup table indexed by position in the array, reused across all projects for visual consistency.
- Fanned-out cards keep the same hard border + per-accent shadow (`shadow-hard-lg` / `shadow-hard-pink` / `shadow-hard-lime`, from the existing `SHADOW` map in `ProjectRow`) so they read as part of the same design system.
- Only the front (last array index) card shows the mono-font caption label, matching current single-image behavior; back cards render without a label to avoid clutter.
- z-index follows array order (later index = higher = more "on top"), both idle and fanned.

## Error handling / edge cases

- `media.length === 0`: not a supported/expected case (type requires at least the existing single entry going in); no special handling beyond TypeScript requiring a non-empty-in-practice array. (We won't add runtime validation for this — it's a content-authoring invariant, same as today's single-`media` requirement.)
- Missing `src` on any stacked image: falls back to the existing striped placeholder look (unchanged `MediaSlot` behavior) — so a project can mix real photos and placeholders while more screenshots are being collected.
- Touch devices without hover: tap toggles fan/collapse; a second tap on the same collage collapses it. Tapping outside doesn't need to collapse it (kept simple — no outside-click listener, consistent with not adding unrequested behavior).

## Testing / verification

- `npx tsc --noEmit` after the `Project.media` type change and `content/projects.ts` migration.
- Manual verification via the `run`/dev-server flow: load `/`, scroll to Projects, confirm:
  - Single-media projects render identically to before.
  - A project temporarily given 3 test images (local only, not committed) shows a stacked pile that fans out on hover and collapses on mouse-leave.
  - Reduced-motion (`prefers-reduced-motion: reduce`) shows all images statically without the fan animation.
  - Existing scroll-in reveal (clip wipe) still plays for both single- and multi-image projects.
