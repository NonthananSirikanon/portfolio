"use client";

import { useEffect, useRef, type RefObject } from "react";
import { prefersReduced } from "@/lib/gsap";

/**
 * Fires `onReveal` once when the element scrolls into view.
 *
 * Uses IntersectionObserver rather than ScrollTrigger for entrance reveals so
 * they are immune to late-loading webfonts shifting layout height (which can
 * otherwise leave lower sections stuck hidden).
 */
export function useReveal<T extends HTMLElement>(
  ref: RefObject<T>,
  onReveal: () => void,
  options?: IntersectionObserverInit
) {
  const cb = useRef(onReveal);
  cb.current = onReveal;

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReduced()) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          io.unobserve(entry.target);
          cb.current();
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -8% 0px", ...options }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
}
