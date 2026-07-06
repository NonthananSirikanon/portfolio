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
