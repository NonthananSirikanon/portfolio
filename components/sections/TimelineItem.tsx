"use client";

import Image from "next/image";
import { Reveal } from "@/components/ui/Reveal";
import type { Accent, Milestone } from "@/types/content";

// In the dark section an "ink" dot reads as paper.
const DOT: Record<Accent, string> = {
  lime: "bg-lime",
  pink: "bg-pink",
  ink: "bg-paper",
};

export function TimelineItem({ item, isLast }: { item: Milestone; isLast?: boolean }) {
  return (
    <Reveal as="div" className={`relative ${isLast ? "" : "pb-12"}`}>
      {item.current ? (
        <div
          className="absolute -left-9 top-[2px] h-4 w-4 animate-bob rounded-full bg-lime"
          aria-hidden
        />
      ) : (
        <div
          className={`absolute -left-[34px] top-1 h-3 w-3 rounded-full ${DOT[item.dot]}`}
          aria-hidden
        />
      )}

      <div className="flex flex-wrap items-baseline gap-[14px]">
        <div className="font-display text-[clamp(24px,3vw,38px)] font-semibold">{item.period}</div>
        {item.badge && (
          <span className="rounded-full bg-pink px-[10px] py-1 text-[12px] font-semibold uppercase tracking-[0.08em] text-ink">
            {item.badge}
          </span>
        )}
        {item.current && <span className="font-serif text-[22px] italic text-lime">now →</span>}
      </div>

      <p className="mt-2 max-w-[60ch] text-[16px] leading-[1.55] opacity-80">{item.body}</p>

      {item.photo && (
        <div className="relative mt-4 h-[160px] w-[220px] overflow-hidden border-[1.5px] border-paper/30">
          <Image src={item.photo.src} alt={item.photo.alt} fill className="object-cover" sizes="220px" />
        </div>
      )}
    </Reveal>
  );
}
