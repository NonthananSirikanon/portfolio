"use client";

import { useRef, createElement } from "react";
import { useGSAP, gsap, prefersReduced } from "@/lib/gsap";
import { wordsReveal } from "@/lib/animations";
import { useReveal } from "@/hooks/useReveal";

type Tag = "span" | "h1" | "h2" | "h3" | "p" | "div";

interface SplitTextProps {
  text: string;
  className?: string;
  as?: Tag;
  /** A single word to render in the italic serif accent (e.g. "built"). */
  italicWord?: string;
  /**
   * When true (default) the component reveals itself on scroll (via
   * IntersectionObserver). Set false to let a parent timeline drive the reveal —
   * the parent should target `.split-inner` within its own scope.
   */
  animate?: boolean;
}

/**
 * Splits a string into per-word mask spans for the collage "line reveal".
 * Pure React render — no innerHTML surgery.
 */
export function SplitText({
  text,
  className,
  as = "span",
  italicWord,
  animate = true,
}: SplitTextProps) {
  const ref = useRef<HTMLElement>(null);
  const words = text.split(" ");

  // Hide the word inners up-front so there is no flash before reveal.
  useGSAP(
    () => {
      if (!animate || prefersReduced()) return;
      const inners = ref.current?.querySelectorAll(".split-inner");
      if (inners?.length) gsap.set(inners, { yPercent: 120 });
    },
    { scope: ref }
  );

  // Reveal when scrolled into view.
  useReveal(ref, () => {
    if (!animate) return;
    const inners = ref.current?.querySelectorAll(".split-inner");
    if (inners?.length) wordsReveal(inners);
  });

  return createElement(
    as,
    { ref, className },
    words.map((word, i) => {
      const clean = word.replace(/[.,!?;:]/g, "");
      const isItalic = italicWord && clean === italicWord;
      return (
        <span
          key={i}
          className="split-mask inline-block overflow-hidden align-top pb-[0.14em] mr-[0.24em]"
        >
          <span
            className={
              "split-inner inline-block will-change-transform" +
              (isItalic ? " font-serif italic font-normal" : "")
            }
          >
            {word}
          </span>
        </span>
      );
    })
  );
}
