"use client";

import { useRef } from "react";
import { useGSAP, gsap, prefersReduced } from "@/lib/gsap";
import { useReveal } from "@/hooks/useReveal";
import { useTilt } from "@/hooks/useTilt";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { MediaSlot } from "@/components/ui/MediaSlot";
import type { Accent, Project } from "@/types/content";

const SHADOW: Record<Accent, string> = {
  ink: "shadow-hard-lg",
  pink: "shadow-hard-pink",
  lime: "shadow-hard-lime",
};

interface ProjectRowProps {
  project: Project;
  isLast?: boolean;
}

export function ProjectRow({ project, isLast }: ProjectRowProps) {
  const row = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLDivElement>(null);
  useTilt(media, 9);

  // Hide up-front (no flash), then reveal on scroll-in via IntersectionObserver.
  useGSAP(
    () => {
      if (prefersReduced()) return;
      const content = row.current?.querySelector("[data-row-content]");
      const fill = media.current?.querySelector("[data-media-fill]");
      if (content) gsap.set(content, { opacity: 0, y: 54 });
      if (fill) gsap.set(fill, { clipPath: "inset(100% 0% 0% 0%)" });
    },
    { scope: row }
  );

  useReveal(row, () => {
    const content = row.current?.querySelector("[data-row-content]");
    const fill = media.current?.querySelector("[data-media-fill]");
    if (content) gsap.to(content, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" });
    if (fill) gsap.to(fill, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power3.out" });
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

      <MediaSlot
        ref={media}
        media={project.media}
        className={`h-[clamp(220px,34vw,440px)] border-[1.5px] border-ink ${SHADOW[project.accent]}`}
        style={{ rotate: `${project.rotate}deg` }}
        labelClassName={project.media.dark ? "bg-pink text-ink" : "bg-ink text-paper"}
      />
    </div>
  );
}
