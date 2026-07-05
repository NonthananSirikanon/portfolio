"use client";

import { useRef } from "react";
import { useGSAP, gsap, ScrollTrigger, prefersReduced } from "@/lib/gsap";

type Theme = "ink" | "blue" | "paper";

interface MarqueeProps {
  items: string[];
  dir?: "left" | "right";
  theme?: Theme;
}

const THEME: Record<Theme, { band: string; star: string[] }> = {
  ink: { band: "bg-ink text-paper border-y-[1.5px] border-ink", star: ["text-lime", "text-pink"] },
  blue: { band: "bg-blue text-paper border-y-[1.5px] border-ink", star: ["text-lime", "text-paper"] },
  paper: { band: "bg-paper text-ink border-t-[1.5px] border-ink", star: ["text-lime", "text-pink"] },
};

/**
 * Infinite horizontal marquee whose speed reacts to scroll velocity.
 * Renders the item list twice so the loop is seamless.
 */
export function Marquee({ items, dir = "left", theme = "ink" }: MarqueeProps) {
  const track = useRef<HTMLDivElement>(null);
  const t = THEME[theme];

  useGSAP(
    () => {
      const el = track.current;
      if (!el || prefersReduced()) return;

      const half = el.scrollWidth / 2;
      const d = dir === "right" ? 1 : -1;
      gsap.set(el, { x: d < 0 ? 0 : -half });
      const tween = gsap.to(el, {
        x: d < 0 ? -half : 0,
        duration: Math.max(half / 55, 8),
        ease: "none",
        repeat: -1,
      });

      let vel = 0;
      const st = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          vel = self.getVelocity();
        },
      });
      const tick = () => {
        tween.timeScale(1 + Math.min(Math.abs(vel) / 220, 6));
        vel *= 0.9;
      };
      gsap.ticker.add(tick);

      return () => {
        gsap.ticker.remove(tick);
        st.kill();
        tween.kill();
      };
    },
    { scope: track }
  );

  const Row = () => (
    <span className="flex shrink-0 items-center pr-10 font-display text-[clamp(28px,4vw,56px)] font-medium uppercase tracking-[-0.01em]">
      {items.map((item, i) => (
        <span key={i} className="flex items-center">
          {item}
          <span className={`px-4 ${t.star[i % t.star.length]}`}>✦</span>
        </span>
      ))}
    </span>
  );

  return (
    <div className={`overflow-hidden py-[18px] ${t.band}`}>
      <div ref={track} className="flex w-max whitespace-nowrap will-change-transform">
        <Row />
        <Row />
      </div>
    </div>
  );
}
