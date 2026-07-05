"use client";

import { useRef, createElement, type ReactNode } from "react";
import { useGSAP, gsap, prefersReduced } from "@/lib/gsap";
import { useReveal } from "@/hooks/useReveal";

interface RevealProps {
  children: ReactNode;
  className?: string;
  as?: "div" | "li" | "article" | "section";
  y?: number;
  delay?: number;
}

/**
 * Fades + slides its children up when scrolled into view (IntersectionObserver).
 * A drop-in wrapper for cards, list items, and content blocks.
 */
export function Reveal({ children, className, as = "div", y = 54, delay = 0 }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReduced()) return;
      if (ref.current) gsap.set(ref.current, { opacity: 0, y });
    },
    { scope: ref }
  );

  useReveal(ref, () => {
    if (ref.current) gsap.to(ref.current, { opacity: 1, y: 0, duration: 0.9, delay, ease: "power3.out" });
  });

  return createElement(as, { ref, className }, children);
}
