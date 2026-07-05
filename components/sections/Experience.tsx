"use client";

import { useRef } from "react";
import { useGSAP, prefersReduced } from "@/lib/gsap";
import { drawLine } from "@/lib/animations";
import { SplitText } from "@/components/ui/SplitText";
import { TimelineItem } from "@/components/sections/TimelineItem";
import { experience } from "@/content/experience";

export function Experience() {
  const section = useRef<HTMLElement>(null);
  const line = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReduced() || !line.current || !section.current) return;
      drawLine(line.current, section.current);
    },
    { scope: section }
  );

  return (
    <section
      id="experience"
      ref={section}
      className="relative bg-ink px-[min(48px,6vw)] py-[clamp(90px,13vh,170px)] text-paper scroll-mt-[90px]"
    >
      <div className="mx-auto w-[min(1100px,92vw)]">
        <div className="mb-[18px] font-mono text-[13px] tracking-[0.1em] opacity-55">(04) — THE JOURNEY</div>
        <SplitText
          as="h2"
          text="How I got here."
          italicWord="here"
          className="mb-16 block font-display text-h2 font-semibold"
        />

        <div className="relative pl-[34px]">
          {/* static rail + drawn rail */}
          <div className="absolute bottom-0 left-[6px] top-0 w-[2px] bg-paper/20" aria-hidden />
          <div ref={line} className="absolute bottom-0 left-[6px] top-0 w-[2px] origin-top bg-lime" aria-hidden />

          {experience.map((m, i) => (
            <TimelineItem key={m.id} item={m} isLast={i === experience.length - 1} />
          ))}
        </div>
      </div>
    </section>
  );
}
