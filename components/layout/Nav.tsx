"use client";

import { profile } from "@/content/profile";
import { scrollToId } from "@/lib/smoothScroll";

const LINKS = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Work", href: "#projects" },
  { label: "Journey", href: "#experience" },
  { label: "Contact", href: "#contact" },
];

export function Nav() {
  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToId(href);
  };

  return (
    <nav className="fixed inset-x-0 top-0 z-[1000] flex items-center justify-between px-[min(48px,6vw)] py-[22px] text-paper mix-blend-difference">
      <a href="#hero" onClick={go("#hero")} className="font-display text-[18px] font-semibold tracking-[-0.02em]">
        NS<span className="text-lime">.</span>
      </a>

      <div className="hidden gap-7 text-[13px] font-medium uppercase tracking-[0.04em] md:flex">
        {LINKS.map((l) => (
          <a key={l.href} href={l.href} onClick={go(l.href)}>
            {l.label}
          </a>
        ))}
      </div>

      <a
        href="#contact"
        onClick={go("#contact")}
        className="flex items-center gap-2 rounded-full border border-paper px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.06em]"
      >
        <span className="inline-block h-[7px] w-[7px] rounded-full bg-lime" />
        {profile.available ? "Available" : "Booked"}
      </a>
    </nav>
  );
}
