"use client";

import { type RefObject } from "react";
import { useGSAP, prefersReduced } from "@/lib/gsap";
import { parallax } from "@/lib/animations";

/** Scrubbed vertical parallax on the referenced element. */
export function useParallax<T extends HTMLElement>(
  ref: RefObject<T>,
  speed = 0.2
) {
  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReduced()) return;
      parallax(el, speed);
    },
    { dependencies: [speed], scope: ref }
  );
}
