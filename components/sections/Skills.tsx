"use client";

import { useRef } from "react";
import { useGSAP, gsap, prefersReduced } from "@/lib/gsap";
import { useReveal } from "@/hooks/useReveal";
import { useParallax } from "@/hooks/useParallax";
import { SplitText } from "@/components/ui/SplitText";
import { Tag } from "@/components/ui/Tag";
import { skills } from "@/content/skills";
import type { SkillGroup } from "@/types/content";

function Group({ group }: { group: SkillGroup }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReduced()) return;
      const tags = ref.current?.querySelectorAll("[data-tag]");
      if (tags?.length) gsap.set(tags, { opacity: 0, scale: 0.8, y: 12 });
    },
    { scope: ref }
  );
  useReveal(ref, () => {
    const tags = ref.current?.querySelectorAll("[data-tag]");
    if (tags?.length)
      gsap.to(tags, { opacity: 1, scale: 1, y: 0, duration: 0.55, stagger: 0.05, ease: "back.out(1.7)" });
  });

  return (
    <div ref={ref}>
      <div className="mb-[18px] text-[12px] uppercase tracking-[0.12em] opacity-50">{group.title}</div>
      <div className="flex flex-wrap gap-3">
        {group.items.map((item) => (
          <Tag key={item.label} label={item.label} variant={item.variant} animated />
        ))}
      </div>
    </div>
  );
}

export function Skills() {
  const watermark = useRef<HTMLDivElement>(null);
  useParallax(watermark, 0.3);

  return (
    <section
      id="skills"
      className="relative overflow-hidden border-y-[1.5px] border-ink bg-ink px-[min(48px,6vw)] py-[clamp(90px,13vh,170px)] text-paper scroll-mt-[90px]"
    >
      <div
        ref={watermark}
        aria-hidden
        className="pointer-events-none absolute -right-10 -top-10 font-display text-[220px] font-semibold text-paper/[0.04]"
      >
        STACK
      </div>

      <div className="relative shell">
        <div className="mb-[18px] font-mono text-[13px] tracking-[0.1em] opacity-55">(02) — SKILLS & TOOLS</div>
        <SplitText as="h2" text="The toolkit." className="mb-[50px] block font-display text-h2 font-semibold" />

        <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-10">
          {skills.map((g) => (
            <Group key={g.title} group={g} />
          ))}
        </div>
      </div>
    </section>
  );
}
