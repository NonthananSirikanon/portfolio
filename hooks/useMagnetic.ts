"use client";

import { useEffect, type RefObject } from "react";
import { gsap, finePointer, prefersReduced } from "@/lib/gsap";

/**
 * Magnetic hover: the element eases toward the pointer, springs back on leave.
 * Skipped on touch devices and when reduced motion is requested.
 */
export function useMagnetic<T extends HTMLElement>(
  ref: RefObject<T>,
  strength = 0.4
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !finePointer() || prefersReduced()) return;

    const xTo = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3" });

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * strength);
      yTo((e.clientY - r.top - r.height / 2) * strength);
    };
    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf(el);
    };
  }, [ref, strength]);
}
