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
    const containerRef = useRef<HTMLDivElement | null>(null);
    const cardsRef = useRef<HTMLDivElement[]>([]);
    const fannedRef = useRef(false);
    cardsRef.current.length = 0;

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
        ref={(el: HTMLDivElement | null) => {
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
          // The transform/position target is this plain wrapper, not MediaSlot's
          // own root div — MediaSlot already hardcodes `relative`, and Tailwind's
          // generated stylesheet orders `.relative` after `.absolute`, so passing
          // `absolute` straight into MediaSlot's className loses the cascade and
          // the card collapses to zero height. Keeping `absolute inset-0` on an
          // outer div (which never carries `relative`) sidesteps the conflict.
          <div
            key={i}
            ref={(el) => {
              if (el) cardsRef.current[i] = el;
            }}
            className="absolute inset-0"
            style={{ zIndex: i }}
          >
            <MediaSlot
              media={m}
              className={`h-full w-full border-[1.5px] border-ink ${SHADOW[accent]}`}
              labelClassName={
                i === media.length - 1 ? (m.dark ? "bg-pink text-ink" : "bg-ink text-paper") : "hidden"
              }
            />
          </div>
        ))}
      </div>
    );
  }
);
