"use client";

import { useRef } from "react";
import Image from "next/image";
import { useGSAP, gsap, prefersReduced } from "@/lib/gsap";
import { useReveal } from "@/hooks/useReveal";
import { useTilt } from "@/hooks/useTilt";
import { SplitText } from "@/components/ui/SplitText";
import { Reveal } from "@/components/ui/Reveal";
import { profile } from "@/content/profile";

export function About() {
  const portrait = useRef<HTMLDivElement>(null);
  useTilt(portrait, 7);

  // Portrait fades in + clip-reveals its fill.
  useGSAP(
    () => {
      if (prefersReduced()) return;
      const fill = portrait.current?.querySelector("[data-media-fill]");
      if (portrait.current) gsap.set(portrait.current, { opacity: 0, y: 40 });
      if (fill) gsap.set(fill, { clipPath: "inset(100% 0% 0% 0%)" });
    },
    { scope: portrait }
  );
  useReveal(portrait, () => {
    const fill = portrait.current?.querySelector("[data-media-fill]");
    if (portrait.current) gsap.to(portrait.current, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" });
    if (fill) gsap.to(fill, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power3.out" });
  });

  return (
    <section id="about" className="relative px-[min(48px,6vw)] py-[clamp(90px,13vh,170px)] scroll-mt-[90px]">
      <div className="shell">
        <div className="mb-14 flex flex-wrap items-end justify-between gap-5">
          <div className="font-mono text-[13px] tracking-[0.1em] opacity-60">(01) — ABOUT</div>
          <SplitText
            as="h2"
            text="Ideas into interactive things."
            italicWord="interactive"
            className="block max-w-[14ch] font-display text-h2 font-semibold"
          />
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] items-start gap-6">
          {/* portrait */}
          <div
            ref={portrait}
            className="relative row-span-2 min-h-[420px] overflow-hidden border-[1.5px] border-ink bg-ink shadow-hard-lime [rotate:-1.5deg]"
          >
            <div data-media-fill className={`absolute inset-0 ${profile.photo ? "" : "stripe-ink"}`}>
              {profile.photo && (
                <Image
                  src={profile.photo.src}
                  alt={profile.photo.alt}
                  fill
                  className="object-cover"
                  sizes="(max-width: 860px) 92vw, 640px"
                />
              )}
            </div>
            <span className="absolute left-[14px] top-[14px] font-serif text-[22px] italic text-paper">
              {profile.about.hello}
            </span>
            {!profile.photo && (
              <span className="absolute bottom-[14px] left-[14px] bg-lime px-2 py-1 font-mono text-[11px] font-semibold text-ink">
                DROP PHOTO HERE
              </span>
            )}
          </div>

          {/* body card */}
          <Reveal className="border-[1.5px] border-ink bg-paper p-[30px] shadow-hard [rotate:1deg]">
            <p className="text-[clamp(16px,1.3vw,19px)] leading-[1.55] text-inkbody">{profile.about.body}</p>
          </Reveal>

          {/* accent card */}
          <Reveal className="border-[1.5px] border-ink bg-lime p-[30px] shadow-hard [rotate:-1.2deg]">
            <p className="text-[clamp(16px,1.3vw,19px)] font-medium leading-[1.55] text-ink">
              {profile.about.accentBody}
            </p>
          </Reveal>

          {/* stats */}
          <Reveal className="flex flex-wrap gap-[14px]">
            {profile.stats.map((s) => (
              <div
                key={s.label}
                className={`min-w-[120px] flex-1 border-[1.5px] border-ink p-[18px] text-center ${
                  s.dark ? "bg-ink text-paper" : "bg-paper"
                }`}
              >
                <div className="font-display text-[40px] font-semibold leading-none">{s.value}</div>
                <div className="mt-[6px] text-[12px] uppercase tracking-[0.06em] opacity-70">{s.label}</div>
              </div>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
