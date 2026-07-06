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
