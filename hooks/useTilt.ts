"use client";

import { useEffect, type RefObject } from "react";
import { gsap, finePointer, prefersReduced } from "@/lib/gsap";

/**
 * 3D tilt toward the pointer. The element's parent should establish a
 * `perspective` (e.g. style={{ perspective: "1200px" }}).
 */
export function useTilt<T extends HTMLElement>(ref: RefObject<T>, max = 9) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !finePointer() || prefersReduced()) return;

    gsap.set(el, { transformPerspective: 800, transformStyle: "preserve-3d" });
    const rx = gsap.quickTo(el, "rotationX", { duration: 0.4, ease: "power2" });
    const ry = gsap.quickTo(el, "rotationY", { duration: 0.4, ease: "power2" });

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * max);
      rx((0.5 - (e.clientY - r.top) / r.height) * max);
    };
    const onLeave = () => {
      rx(0);
      ry(0);
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf(el);
    };
  }, [ref, max]);
}
